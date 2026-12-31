import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createFakeSupabase } from '../helpers/fake-supabase'

const h = vi.hoisted(() => ({
  user: { id: 'u1' } as { id: string } | null,
  svc: null as unknown,
  list: vi.fn(),
  update: vi.fn(),
}))
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }))
vi.mock('@/lib/observability', () => ({ captureException: vi.fn(), captureEvent: vi.fn() }))
vi.mock('@/lib/supabase/server', () => ({
  createClient: async () => ({ auth: { getUser: async () => ({ data: { user: h.user } }) } }),
}))
vi.mock('@/lib/supabase/service', () => ({ createServiceClient: () => h.svc }))
vi.mock('@/lib/stripe/client', () => ({
  getStripe: () => ({ subscriptions: { list: h.list, update: h.update } }),
}))

import { cancelAccountDeletion, requestAccountDeletion } from '@/lib/actions/account-deletion'

const NOW = new Date('2027-01-01T00:00:00.000Z')
const IN_30_DAYS = '2027-01-31T00:00:00.000Z'

function setup(tables: Record<string, Record<string, unknown>[]> = {}) {
  const fake = createFakeSupabase({ users: [{ id: 'u1', stripe_customer_id: null }], ...tables })
  h.svc = fake.client
  return fake.state
}

beforeEach(() => {
  vi.useFakeTimers({ now: NOW, toFake: ['Date'] })
  vi.clearAllMocks()
  h.user = { id: 'u1' }
  h.list.mockResolvedValue({ data: [{ id: 'sub_1' }] })
  h.update.mockResolvedValue({})
})
afterEach(() => vi.useRealTimers())

describe('requestAccountDeletion', () => {
  it('records a deletion 30 days ahead and notifies the user', async () => {
    const state = setup()
    expect(await requestAccountDeletion()).toEqual({ scheduledFor: IN_30_DAYS })
    expect(state.tables.account_deletion_requests).toEqual([
      { user_id: 'u1', scheduled_for: IN_30_DAYS },
    ])
    expect(state.tables.notifications).toHaveLength(1)
  })

  it('keeps the original date when asked twice', async () => {
    const earlier = '2027-01-10T00:00:00.000Z'
    const state = setup({ account_deletion_requests: [{ user_id: 'u1', scheduled_for: earlier }] })
    expect(await requestAccountDeletion()).toEqual({ scheduledFor: earlier })
    expect(state.tables.account_deletion_requests).toHaveLength(1)
    expect(state.tables.notifications ?? []).toHaveLength(0)
  })

  it('stops a paid plan from renewing', async () => {
    setup({ users: [{ id: 'u1', stripe_customer_id: 'cus_1' }] })
    await requestAccountDeletion()
    expect(h.update).toHaveBeenCalledWith('sub_1', { cancel_at_period_end: true })
  })

  it('records nothing when the paid plan could not be stopped', async () => {
    h.update.mockRejectedValue(new Error('stripe down'))
    const state = setup({ users: [{ id: 'u1', stripe_customer_id: 'cus_1' }] })
    expect(await requestAccountDeletion()).toEqual({ error: 'failed' })
    expect(state.tables.account_deletion_requests ?? []).toHaveLength(0)
  })

  it('refuses while a lesson is still booked', async () => {
    const state = setup({
      lessons: [{ learner_id: 'u1', tutor_id: 't', status: 'scheduled', scheduled_at: IN_30_DAYS }],
    })
    expect(await requestAccountDeletion()).toEqual({ error: 'upcoming_lessons' })
    expect(state.tables.account_deletion_requests ?? []).toHaveLength(0)
  })

  it('reports a failure when the request could not be saved', async () => {
    const state = setup()
    state.failOn.add('account_deletion_requests')
    expect(await requestAccountDeletion()).toEqual({ error: 'failed' })
  })

  it('refuses signed-out callers', async () => {
    const state = setup()
    h.user = null
    expect(await requestAccountDeletion()).toEqual({ error: 'unauthenticated' })
    expect(state.tables.account_deletion_requests).toBeUndefined()
  })
})

describe('cancelAccountDeletion', () => {
  it("removes only the caller's request", async () => {
    const state = setup({
      account_deletion_requests: [
        { user_id: 'u1', scheduled_for: IN_30_DAYS },
        { user_id: 'u2', scheduled_for: IN_30_DAYS },
      ],
    })
    expect(await cancelAccountDeletion()).toEqual({ success: true })
    expect(state.tables.account_deletion_requests.map((r) => r.user_id)).toEqual(['u2'])
  })

  it('is too late once the date has passed, because deletion may be running', async () => {
    const state = setup({
      account_deletion_requests: [{ user_id: 'u1', scheduled_for: '2026-12-31T00:00:00.000Z' }],
    })
    expect(await cancelAccountDeletion()).toEqual({ error: 'too_late' })
    expect(state.tables.account_deletion_requests).toHaveLength(1)
  })
})
