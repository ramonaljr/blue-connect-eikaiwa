import { NextRequest, NextResponse } from 'next/server'
import { getStripe } from '@/lib/stripe/client'
import { createServiceClient } from '@/lib/supabase/service'
import { fulfillCreditPurchase, syncSubscription } from '@/lib/stripe/fulfillment'
import { captureException } from '@/lib/observability'

export async function POST(request: NextRequest) {
  // Use service role for webhook (no user context)
  const supabase = createServiceClient()
  const body = await request.text()
  const sig = request.headers.get('stripe-signature')!

  let event
  try {
    event = getStripe().webhooks.constructEvent(
      body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET!
    )
  } catch {
    return NextResponse.json({ error: 'Webhook signature verification failed' }, { status: 400 })
  }

  // Idempotency: claim the event id before processing. Stripe retries events,
  // and this skips ones already handled. (Credit grants are also unique per
  // purchase and billing month, see grantCredits.)
  const { error: claimError } = await supabase
    .from('processed_stripe_events')
    .insert({ event_id: event.id })

  if (claimError) {
    // 23505 = unique violation => already processed, safe to ack.
    if (claimError.code === '23505') {
      return NextResponse.json({ received: true, duplicate: true })
    }
    // Unexpected error claiming the event: signal failure so Stripe retries.
    return NextResponse.json({ error: 'Failed to record event' }, { status: 500 })
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed':
      case 'checkout.session.async_payment_succeeded': {
        const session = event.data.object
        if (session.mode === 'payment') {
          await fulfillCreditPurchase(supabase, session)
        } else if (session.mode === 'subscription') {
          await syncSubscription(supabase, session.customer as string)
        }
        break
      }

      case 'invoice.payment_succeeded':
      case 'customer.subscription.updated':
      case 'customer.subscription.deleted': {
        await syncSubscription(supabase, event.data.object.customer as string)
        break
      }

      case 'account.updated': {
        // Stripe Connect: flip the tutor's payouts_enabled once their Express
        // account can both accept charges and receive payouts.
        const account = event.data.object
        const enabled = Boolean(account.charges_enabled) && Boolean(account.payouts_enabled)

        await supabase
          .from('tutor_profiles')
          .update({ payouts_enabled: enabled })
          .eq('stripe_connect_account_id', account.id)
        break
      }
    }
  } catch (err) {
    // Release the claim so Stripe's retry can reprocess this event.
    await supabase.from('processed_stripe_events').delete().eq('event_id', event.id)
    captureException(err, { scope: 'stripe.webhook', eventId: event.id, eventType: event.type })
    return NextResponse.json({ error: 'Handler failed' }, { status: 500 })
  }

  return NextResponse.json({ received: true })
}
