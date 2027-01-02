// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { NextRequest } from 'next/server'
import { createFakeBillingDb } from '../helpers/fake-billing-db'

const mocks = vi.hoisted(() => {
  process.env.NEXT_PUBLIC_APP_URL = 'https://app.test'
  process.env.STRIPE_PRO_PRICE_ID = 'price_pro'
  process.env.STRIPE_PREMIUM_PRICE_ID = 'price_premium'
  process.env.STRIPE_AI_VOICE_PACK_PRICE_ID = 'price_voice'
  return {
    user: null as { id: string; email: string } | null,
    userDb: null as unknown as { from: (t: string) => unknown },
    serviceDb: null as unknown,
    subscriptions: [] as unknown[],
    createCustomer: vi.fn(),
    createCheckout: vi.fn(),
    createPortal: vi.fn(),
    updateSubscription: vi.fn(),
  }
})

vi.mock('@/lib/stripe/client', () => ({
  getStripe: () => ({
    customers: { create: mocks.createCustomer },
    checkout: { sessions: { create: mocks.createCheckout } },
    billingPortal: { sessions: { create: mocks.createPortal } },
    subscriptions: { list: async () => ({ data: mocks.subscriptions }), update: mocks.updateSubscription },
  }),
}))
vi.mock('@/lib/supabase/server', () => ({
  createClient: async () => ({
    from: (t: string) => mocks.userDb.from(t),
    auth: { getUser: async () => ({ data: { user: mocks.user } }) },
  }),
}))
vi.mock('@/lib/supabase/service', () => ({ createServiceClient: () => mocks.serviceDb }))
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }))
vi.mock('next/headers', () => ({ headers: async () => new Headers({ origin: 'https://app.test' }) }))
vi.mock('@/lib/observability', () => ({ captureException: vi.fn(), captureEvent: vi.fn() }))

import { requestAccountDeletion } from '@/lib/actions/account-deletion'
import { createCheckoutSession, createCustomerPortalSession, purchaseCredits } from '@/lib/actions/stripe'
import { POST as checkoutRoute } from '@/app/api/stripe/checkout/route'

let fake: ReturnType<typeof createFakeBillingDb>

function setCustomer(id: string | null) {
  fake = createFakeBillingDb({ users: [{ id: 'user-1', stripe_customer_id: id }] })
  // Students cannot write their own billing fields; only the service role can.
  mocks.userDb = fake.client(['users.update'])
  mocks.serviceDb = fake.client()
}

const proSubscription = {
  id: 'sub_1',
  customer: 'cus_1',
  status: 'active',
  items: { data: [{ id: 'si_1', price: { id: 'price_pro' }, current_period_start: 1000 }] },
}

beforeEach(() => {
  vi.clearAllMocks()
  mocks.user = { id: 'user-1', email: 'learner@example.test' }
  mocks.subscriptions = []
  mocks.createCustomer.mockResolvedValue({ id: 'cus_new' })
  mocks.createCheckout.mockResolvedValue({ url: 'https://stripe.test/checkout' })
  mocks.createPortal.mockResolvedValue({ url: 'https://stripe.test/portal' })
  setCustomer(null)
})

describe('first upgrade from Settings', () => {
  it('saves the Stripe customer, so managing the plan works afterwards', async () => {
    expect(await createCheckoutSession('pro')).toEqual({ url: 'https://stripe.test/checkout' })

    expect(fake.rows('users')[0].stripe_customer_id).toBe('cus_new')
    expect(mocks.createCheckout).toHaveBeenCalledWith(
      expect.objectContaining({
        customer: 'cus_new',
        mode: 'subscription',
        line_items: [{ price: 'price_pro', quantity: 1 }],
      })
    )
    expect(await createCustomerPortalSession()).toEqual({ url: 'https://stripe.test/portal' })
  })

  it('lets a later account deletion stop the plan from renewing', async () => {
    await createCheckoutSession('pro')
    mocks.subscriptions = [proSubscription]

    expect(await requestAccountDeletion()).toHaveProperty('scheduledFor')
    expect(mocks.updateSubscription).toHaveBeenCalledWith('sub_1', { cancel_at_period_end: true })
  })

  it('reuses the saved customer', async () => {
    setCustomer('cus_1')
    await createCheckoutSession('pro')
    expect(mocks.createCustomer).not.toHaveBeenCalled()
  })

  it('takes no payment when the customer could not be saved', async () => {
    fake.failOn.add('users.update')
    expect(await createCheckoutSession('pro')).toHaveProperty('error')
    expect(mocks.createCheckout).not.toHaveBeenCalled()
  })

  it('refuses a plan that is not for sale', async () => {
    expect(await createCheckoutSession('free' as 'pro')).toHaveProperty('error')
    expect(mocks.createCheckout).not.toHaveBeenCalled()
  })
})

describe('changing plan with a subscription already running', () => {
  beforeEach(() => {
    setCustomer('cus_1')
    mocks.subscriptions = [proSubscription]
  })

  it('changes the existing subscription instead of opening a second one', async () => {
    expect(await createCheckoutSession('premium')).toEqual({ url: 'https://stripe.test/portal' })

    expect(mocks.createCheckout).not.toHaveBeenCalled()
    expect(mocks.createPortal).toHaveBeenCalledWith(
      expect.objectContaining({
        customer: 'cus_1',
        flow_data: expect.objectContaining({
          type: 'subscription_update_confirm',
          subscription_update_confirm: {
            subscription: 'sub_1',
            items: [{ id: 'si_1', price: 'price_premium', quantity: 1 }],
          },
        }),
      })
    )
  })

  it('does the same through the checkout API route', async () => {
    const res = await checkoutRoute(
      new NextRequest('https://app.test/api/stripe/checkout', {
        method: 'POST',
        body: JSON.stringify({ tier: 'premium' }),
      })
    )
    expect(await res.json()).toEqual({ url: 'https://stripe.test/portal' })
    expect(mocks.createCheckout).not.toHaveBeenCalled()
  })

  it.each(['past_due', 'unpaid', 'paused'])('sends a %s subscription to the billing page', async (status) => {
    mocks.subscriptions = [{ ...proSubscription, status }]
    expect(await createCheckoutSession('premium')).toEqual({ url: 'https://stripe.test/portal' })

    expect(mocks.createCheckout).not.toHaveBeenCalled()
    expect(mocks.createPortal.mock.calls[0][0]).not.toHaveProperty('flow_data')
  })

  it('opens a new checkout once the old subscription has ended', async () => {
    mocks.subscriptions = [{ ...proSubscription, status: 'canceled' }]
    expect(await createCheckoutSession('premium')).toEqual({ url: 'https://stripe.test/checkout' })
  })
})

describe('buying extra credits', () => {
  it('ties the payment to the saved customer and says what was bought', async () => {
    await purchaseCredits('ai_voice_10')

    expect(fake.rows('users')[0].stripe_customer_id).toBe('cus_new')
    expect(mocks.createCheckout).toHaveBeenCalledWith(
      expect.objectContaining({
        customer: 'cus_new',
        mode: 'payment',
        metadata: { supabase_user_id: 'user-1', credit_type: 'ai_voice', credit_amount: '10' },
      })
    )
  })
})

it('needs a signed-in user', async () => {
  mocks.user = null
  expect(await createCheckoutSession('pro')).toEqual({ error: 'Unauthorized' })
  expect(await purchaseCredits('ai_voice_10')).toEqual({ error: 'Unauthorized' })
})
