import type Stripe from 'stripe'
import type { SupabaseClient } from '@supabase/supabase-js'
import type { SubscriptionStatus } from '@/lib/types/database'
import { grantCredits } from '@/lib/credits'
import { getStripe } from '@/lib/stripe/client'
import { CREDIT_PRODUCTS, STRIPE_PLANS } from '@/lib/stripe/config'

// Premium includes 4 certified-tutor lesson credits per billing cycle.
const PREMIUM_MONTHLY_CREDITS = 4
// 33 days gives slack so credits never lapse before the next monthly charge.
const PREMIUM_CREDIT_VALID_DAYS = 33
const PURCHASED_CREDIT_VALID_DAYS = 180

const LIVE_STATUSES = ['active', 'trialing', 'past_due'] as const
type LiveStatus = (typeof LIVE_STATUSES)[number]

// Adds bought credits once per checkout, however many events report it. Pay-later
// methods complete checkout before the money arrives, so unpaid ones wait for
// checkout.session.async_payment_succeeded.
export async function fulfillCreditPurchase(service: SupabaseClient, session: Stripe.Checkout.Session) {
  if (session.payment_status === 'unpaid') return

  const { supabase_user_id: userId, credit_type: type, credit_amount: rawAmount } = session.metadata ?? {}
  const product = Object.values(CREDIT_PRODUCTS).find((p) => p.type === type)
  const amount = Number(rawAmount)
  if (!userId || !product || !Number.isInteger(amount) || amount <= 0) {
    throw new Error(`Paid checkout ${session.id} does not say which credits to add`)
  }

  const payment = session.payment_intent
  await grantCredits(service, {
    reason: `purchase:${session.id}`,
    userId,
    type: product.type,
    amount,
    source: 'purchase',
    validDays: PURCHASED_CREDIT_VALID_DAYS,
    stripePaymentId: typeof payment === 'string' ? payment : payment?.id,
  })
}

// Copies the customer's current plan from Stripe to our database. It reads the
// live state rather than the event, so late, repeated or out-of-order events
// all end in the same place.
export async function syncSubscription(service: SupabaseClient, customerId: string) {
  const { data: user, error } = await service
    .from('users')
    .select('id')
    .eq('stripe_customer_id', customerId)
    .maybeSingle()
  if (error) throw new Error(`Could not look up customer ${customerId}: ${error.message}`)
  if (!user) return

  const { data: all } = await getStripe().subscriptions.list({
    customer: customerId,
    status: 'all',
    limit: 100,
    expand: ['data.latest_invoice'],
  })
  // Unfinished first payments say nothing about the plan yet.
  const subscriptions = all.filter((s) => s.status !== 'incomplete' && s.status !== 'incomplete_expired')
  if (subscriptions.length === 0) return

  const live = subscriptions.find((s) => LIVE_STATUSES.includes(s.status as LiveStatus))
  if (!live) {
    await savePlan(service, user.id, 'free', 'canceled')
    return
  }

  const item = live.items.data[0]
  const tier = tierForPrice(item.price.id)
  await savePlan(service, user.id, tier, live.status as LiveStatus)

  const invoice = live.latest_invoice
  const paid = typeof invoice === 'object' && invoice?.status === 'paid'
  if (tier === 'premium' && paid) {
    // One set per billing month, shared by first payment, renewal and upgrade.
    await grantCredits(service, {
      reason: `premium:${live.id}:${item.current_period_start}`,
      userId: user.id,
      type: 'lesson_certified',
      amount: PREMIUM_MONTHLY_CREDITS,
      source: 'subscription',
      validDays: PREMIUM_CREDIT_VALID_DAYS,
    })
  }
}

function tierForPrice(priceId: string): 'pro' | 'premium' {
  if (priceId === STRIPE_PLANS.premium.priceId) return 'premium'
  if (priceId === STRIPE_PLANS.pro.priceId) return 'pro'
  throw new Error(`Subscription uses unknown price ${priceId}`)
}

async function savePlan(
  service: SupabaseClient,
  userId: string,
  tier: 'free' | 'pro' | 'premium',
  status: SubscriptionStatus
) {
  const { error } = await service
    .from('users')
    .update({ subscription_tier: tier, subscription_status: status })
    .eq('id', userId)
  if (error) throw new Error(`Could not save the plan: ${error.message}`)
}
