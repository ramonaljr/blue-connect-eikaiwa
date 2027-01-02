// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest'
import Stripe from 'stripe'
import { NextRequest } from 'next/server'
import { createFakeBillingDb } from '../helpers/fake-billing-db'

const mocks = vi.hoisted(() => {
  process.env.STRIPE_WEBHOOK_SECRET = 'whsec_test'
  process.env.STRIPE_PRO_PRICE_ID = 'price_pro'
  process.env.STRIPE_PREMIUM_PRICE_ID = 'price_premium'
  return { db: null as unknown, subscriptions: [] as unknown[] }
})

// Real SDK for signature checks; only the network call is replaced.
const sdk = new Stripe('sk_test_unused')

vi.mock('@/lib/stripe/client', () => ({
  getStripe: () => ({
    webhooks: sdk.webhooks,
    subscriptions: {
      list: async ({ customer }: { customer: string }) => ({
        data: mocks.subscriptions.filter((s) => (s as { customer: string }).customer === customer),
      }),
    },
  }),
}))
vi.mock('@supabase/supabase-js', () => ({ createClient: () => mocks.db }))
vi.mock('@/lib/observability', () => ({ captureException: vi.fn(), captureEvent: vi.fn() }))

import { POST } from '@/app/api/stripe/webhook/route'

let fake: ReturnType<typeof createFakeBillingDb>
let eventCount = 0

function send(type: string, object: Record<string, unknown>, id = `evt_${++eventCount}`) {
  const payload = JSON.stringify({ id, object: 'event', type, data: { object } })
  const signature = sdk.webhooks.generateTestHeaderString({ payload, secret: 'whsec_test' })
  return POST(
    new NextRequest('http://localhost/api/stripe/webhook', {
      method: 'POST',
      body: payload,
      headers: { 'stripe-signature': signature },
    })
  )
}

const voicePack = {
  id: 'cs_voice',
  mode: 'payment',
  payment_status: 'paid',
  customer: 'cus_1',
  payment_intent: 'pi_1',
  metadata: { supabase_user_id: 'user-1', credit_type: 'ai_voice', credit_amount: '10' },
}

function subscription(over: Record<string, unknown> = {}, price = 'price_premium', periodStart = 1000) {
  return {
    id: 'sub_1',
    customer: 'cus_1',
    status: 'active',
    latest_invoice: { id: 'in_1', status: 'paid' },
    items: { data: [{ id: 'si_1', price: { id: price }, current_period_start: periodStart }] },
    ...over,
  }
}

const user = () => fake.rows('users')[0]
const creditTotal = (type: string) =>
  fake.rows('credits').filter((c) => c.type === type).reduce((sum, c) => sum + (c.amount as number), 0)

beforeEach(() => {
  fake = createFakeBillingDb({
    users: [{ id: 'user-1', stripe_customer_id: 'cus_1', subscription_tier: 'free', subscription_status: 'active' }],
  })
  mocks.db = fake.client()
  mocks.subscriptions = []
})

describe('buying extra credits', () => {
  it('adds the purchased credits when the payment completes', async () => {
    const res = await send('checkout.session.completed', voicePack)

    expect(res.status).toBe(200)
    expect(fake.rows('credits')).toEqual([
      expect.objectContaining({
        user_id: 'user-1',
        type: 'ai_voice',
        amount: 10,
        source: 'purchase',
        stripe_payment_id: 'pi_1',
      }),
    ])
    expect(new Date(fake.rows('credits')[0].expires_at as string).getTime()).toBeGreaterThan(Date.now())
  })

  it('adds nothing when Stripe repeats the same event', async () => {
    await send('checkout.session.completed', voicePack, 'evt_same')
    const res = await send('checkout.session.completed', voicePack, 'evt_same')

    expect(res.status).toBe(200)
    expect(creditTotal('ai_voice')).toBe(10)
  })

  it('adds nothing when a second, different event reports the same purchase', async () => {
    await send('checkout.session.completed', voicePack)
    await send('checkout.session.async_payment_succeeded', voicePack)

    expect(creditTotal('ai_voice')).toBe(10)
  })

  it('waits for the money when the student pays later, e.g. at a convenience store', async () => {
    await send('checkout.session.completed', { ...voicePack, payment_status: 'unpaid' })
    expect(creditTotal('ai_voice')).toBe(0)

    await send('checkout.session.async_payment_succeeded', voicePack)
    expect(creditTotal('ai_voice')).toBe(10)
  })

  it('asks Stripe to retry when the credits could not be saved', async () => {
    fake.failOn.add('credits.insert')
    const failed = await send('checkout.session.completed', voicePack, 'evt_retry')
    expect(failed.status).toBe(500)

    fake.failOn.clear()
    const retried = await send('checkout.session.completed', voicePack, 'evt_retry')
    expect(retried.status).toBe(200)
    expect(creditTotal('ai_voice')).toBe(10)
  })

  it('does not change the plan', async () => {
    await send('checkout.session.completed', voicePack)
    expect(user().subscription_tier).toBe('free')
  })
})

describe('subscriptions', () => {
  const planSession = {
    id: 'cs_plan',
    mode: 'subscription',
    payment_status: 'paid',
    customer: 'cus_1',
    metadata: { supabase_user_id: 'user-1', tier: 'premium' },
  }

  it('starts Premium with 4 lessons, however many events report it', async () => {
    mocks.subscriptions = [subscription()]
    await send('customer.subscription.updated', subscription())
    await send('checkout.session.completed', planSession)
    await send('invoice.payment_succeeded', { customer: 'cus_1', billing_reason: 'subscription_create' })

    expect(user()).toMatchObject({ subscription_tier: 'premium', subscription_status: 'active' })
    expect(creditTotal('lesson_certified')).toBe(4)
  })

  it('gives Pro no lessons', async () => {
    mocks.subscriptions = [subscription({}, 'price_pro')]
    await send('checkout.session.completed', { ...planSession, metadata: { supabase_user_id: 'user-1', tier: 'pro' } })

    expect(user().subscription_tier).toBe('pro')
    expect(fake.rows('credits')).toEqual([])
  })

  it('gives 4 lessons when Pro changes to Premium', async () => {
    Object.assign(user(), { subscription_tier: 'pro' })
    mocks.subscriptions = [subscription()]
    await send('customer.subscription.updated', subscription())

    expect(user().subscription_tier).toBe('premium')
    expect(creditTotal('lesson_certified')).toBe(4)
  })

  it('gives no second set for switching plans back and forth in one month', async () => {
    for (const price of ['price_premium', 'price_pro', 'price_premium']) {
      mocks.subscriptions = [subscription({}, price)]
      await send('customer.subscription.updated', subscription({}, price))
    }
    expect(user().subscription_tier).toBe('premium')
    expect(creditTotal('lesson_certified')).toBe(4)
  })

  it('gives 4 more lessons each month, only once the renewal is paid', async () => {
    mocks.subscriptions = [subscription()]
    await send('checkout.session.completed', planSession)

    mocks.subscriptions = [subscription({ latest_invoice: { id: 'in_2', status: 'open' } }, 'price_premium', 2000)]
    await send('customer.subscription.updated', subscription())
    expect(creditTotal('lesson_certified')).toBe(4)

    mocks.subscriptions = [subscription({ latest_invoice: { id: 'in_2', status: 'paid' } }, 'price_premium', 2000)]
    await send('invoice.payment_succeeded', { customer: 'cus_1', billing_reason: 'subscription_cycle' })
    expect(creditTotal('lesson_certified')).toBe(8)
  })

  it('marks a failed payment as past due and keeps the plan', async () => {
    Object.assign(user(), { subscription_tier: 'premium' })
    mocks.subscriptions = [subscription({ status: 'past_due', latest_invoice: { id: 'in_2', status: 'open' } })]
    await send('customer.subscription.updated', subscription())

    expect(user()).toMatchObject({ subscription_tier: 'premium', subscription_status: 'past_due' })
    expect(fake.rows('credits')).toEqual([])
  })

  it('returns to Free when the subscription ends', async () => {
    Object.assign(user(), { subscription_tier: 'premium' })
    mocks.subscriptions = [subscription({ status: 'canceled' })]
    await send('customer.subscription.deleted', subscription({ status: 'canceled' }))

    expect(user()).toMatchObject({ subscription_tier: 'free', subscription_status: 'canceled' })
  })

  it('leaves the account alone while a first payment is unfinished', async () => {
    mocks.subscriptions = [subscription({ status: 'incomplete' })]
    await send('customer.subscription.updated', subscription({ status: 'incomplete' }))

    expect(user()).toMatchObject({ subscription_tier: 'free', subscription_status: 'active' })
  })

  it('asks Stripe to retry when the plan could not be saved', async () => {
    mocks.subscriptions = [subscription()]
    fake.failOn.add('users.update')
    expect((await send('checkout.session.completed', planSession)).status).toBe(500)
  })
})

it('rejects events that Stripe did not sign', async () => {
  const res = await POST(
    new NextRequest('http://localhost/api/stripe/webhook', {
      method: 'POST',
      body: '{}',
      headers: { 'stripe-signature': 'forged' },
    })
  )
  expect(res.status).toBe(400)
})
