'use server'

import { captureException } from '@/lib/observability'
import { createPortalUrl, getOrCreateCustomer, startPlanChange } from '@/lib/stripe/checkout'
import { getStripe } from '@/lib/stripe/client'
import { CREDIT_PRODUCTS } from '@/lib/stripe/config'
import { createClient } from '@/lib/supabase/server'

type StripePage = { url: string | null; error?: undefined } | { error: string; url?: undefined }

async function getCurrentUser() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  return user
}

export async function createCheckoutSession(tier: 'pro' | 'premium'): Promise<StripePage> {
  const user = await getCurrentUser()
  if (!user) return { error: 'Unauthorized' }

  try {
    return await startPlanChange(user, tier)
  } catch (err) {
    captureException(err, { scope: 'createCheckoutSession', userId: user.id })
    return { error: 'Checkout failed' }
  }
}

export async function createCustomerPortalSession(): Promise<StripePage> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const { data: profile } = await supabase
    .from('users')
    .select('stripe_customer_id')
    .eq('id', user.id)
    .single()

  if (!profile?.stripe_customer_id) return { error: 'No Stripe customer' }

  return { url: await createPortalUrl(profile.stripe_customer_id) }
}

export async function purchaseCredits(productKey: string): Promise<StripePage> {
  const user = await getCurrentUser()
  if (!user) return { error: 'Unauthorized' }

  const product = CREDIT_PRODUCTS[productKey as keyof typeof CREDIT_PRODUCTS]
  if (!product) return { error: 'Invalid product' }

  try {
    const settings = `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/settings`
    const session = await getStripe().checkout.sessions.create({
      customer: await getOrCreateCustomer(user),
      mode: 'payment',
      line_items: [{ price: product.priceId, quantity: 1 }],
      success_url: `${settings}?credits=purchased`,
      cancel_url: settings,
      // The webhook reads these to add the credits once the payment succeeds.
      metadata: {
        supabase_user_id: user.id,
        credit_type: product.type,
        credit_amount: product.credits.toString(),
      },
    })
    return { url: session.url }
  } catch (err) {
    captureException(err, { scope: 'purchaseCredits', userId: user.id })
    return { error: 'Checkout failed' }
  }
}
