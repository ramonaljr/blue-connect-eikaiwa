import { getStripe } from '@/lib/stripe/client'
import { STRIPE_PLANS } from '@/lib/stripe/config'
import { createServiceClient } from '@/lib/supabase/service'

type BillingUser = { id: string; email?: string }

function settingsUrl(query = ''): string {
  return `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/settings${query}`
}

// Returns the user's Stripe customer, creating and saving it the first time.
// Everything after checkout (managing, renewing, cancelling) finds the user
// through this id, so no payment may start before it is saved.
export async function getOrCreateCustomer(user: BillingUser): Promise<string> {
  // stripe_customer_id is protected from the user's own client.
  const service = createServiceClient()
  const { data, error } = await service
    .from('users')
    .select('stripe_customer_id')
    .eq('id', user.id)
    .single()
  if (error) throw new Error(`Could not load the billing profile: ${error.message}`)
  if (data.stripe_customer_id) return data.stripe_customer_id

  const customer = await getStripe().customers.create(
    { email: user.email, metadata: { supabase_user_id: user.id } },
    { idempotencyKey: `customer_${user.id}` }
  )
  const { error: saveError } = await service
    .from('users')
    .update({ stripe_customer_id: customer.id })
    .eq('id', user.id)
  if (saveError) throw new Error(`Could not save the Stripe customer: ${saveError.message}`)
  return customer.id
}

export async function createPortalUrl(customerId: string): Promise<string> {
  const session = await getStripe().billingPortal.sessions.create({
    customer: customerId,
    return_url: settingsUrl(),
  })
  return session.url
}

// The one way to start or change a paid plan. Returns the Stripe page to open.
export async function startPlanChange(
  user: BillingUser,
  tier: string
): Promise<{ url: string | null } | { error: string }> {
  const priceId = tier === 'pro' || tier === 'premium' ? STRIPE_PLANS[tier].priceId : null
  if (!priceId) return { error: 'Invalid plan' }

  const stripe = getStripe()
  const customer = await getOrCreateCustomer(user)
  const { data: subscriptions } = await stripe.subscriptions.list({ customer, status: 'all', limit: 100 })

  const running = subscriptions.find((s) => s.status === 'active' || s.status === 'trialing')
  if (running) {
    const item = running.items.data[0]
    // Already on this plan: nothing to change, so show the billing page.
    if (item.price.id === priceId) return { url: await createPortalUrl(customer) }

    // Stripe's hosted page shows the price difference and asks the user to
    // confirm. The portal settings must allow switching between our plans; if
    // they don't, this throws and nothing is charged.
    const session = await stripe.billingPortal.sessions.create({
      customer,
      return_url: settingsUrl(),
      flow_data: {
        type: 'subscription_update_confirm',
        subscription_update_confirm: {
          subscription: running.id,
          items: [{ id: item.id, price: priceId, quantity: 1 }],
        },
        after_completion: { type: 'redirect', redirect: { return_url: settingsUrl('?success=true') } },
      },
    })
    return { url: session.url }
  }

  // A subscription with a payment problem must be fixed, not duplicated.
  if (subscriptions.some((s) => s.status === 'past_due' || s.status === 'unpaid' || s.status === 'paused')) {
    return { url: await createPortalUrl(customer) }
  }

  const session = await stripe.checkout.sessions.create({
    customer,
    mode: 'subscription',
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: settingsUrl('?success=true'),
    cancel_url: settingsUrl(),
    metadata: { supabase_user_id: user.id, tier },
  })
  return { url: session.url }
}
