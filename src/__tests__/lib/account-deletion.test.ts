import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { SupabaseClient } from '@supabase/supabase-js'
import { createFakeSupabase } from '../helpers/fake-supabase'

const stripe = {
  customers: { del: vi.fn() },
  subscriptions: { list: vi.fn(), update: vi.fn() },
}
vi.mock('@/lib/stripe/client', () => ({ getStripe: () => stripe }))
vi.mock('@/lib/observability', () => ({ captureException: vi.fn(), captureEvent: vi.fn() }))

import { deleteDueAccounts, findDeletionBlocker, stopRenewals } from '@/lib/account-deletion'

const NOW = new Date('2027-02-01T00:00:00.000Z')
const PAST = '2027-01-31T00:00:00.000Z'
const FUTURE = '2027-02-02T00:00:00.000Z'

function setup(extra: Record<string, Record<string, unknown>[]> = {}, avatars: string[] = []) {
  const fake = createFakeSupabase(
    {
      users: [
        { id: 'due', stripe_customer_id: null },
        { id: 'waiting', stripe_customer_id: null },
      ],
      account_deletion_requests: [
        { user_id: 'due', scheduled_for: PAST },
        { user_id: 'waiting', scheduled_for: FUTURE },
      ],
      lessons: [],
      tutor_payouts: [],
      ...extra,
    },
    avatars
  )
  return { ...fake, svc: fake.client as unknown as SupabaseClient }
}

beforeEach(() => {
  vi.clearAllMocks()
  stripe.customers.del.mockResolvedValue({ deleted: true })
  stripe.subscriptions.update.mockResolvedValue({})
})

describe('deleteDueAccounts', () => {
  it('deletes accounts whose waiting period is over and leaves the rest', async () => {
    const { svc, state } = setup()
    expect(await deleteDueAccounts(svc, NOW)).toEqual({ deleted: 1, postponed: 0, failed: 0 })
    expect(state.deletedAuthUsers).toEqual(['due'])
    expect(state.tables.users.map((u) => u.id)).toEqual(['waiting'])
  })

  it('removes uploaded avatars, which would otherwise block the deletion', async () => {
    const { svc, state } = setup({}, ['due.png', 'waiting.png'])
    await deleteDueAccounts(svc, NOW)
    expect(state.avatars).toEqual(['waiting.png'])
    expect(state.deletedAuthUsers).toEqual(['due'])
  })

  it('deletes the Stripe customer, which ends any subscription', async () => {
    const { svc } = setup({ users: [{ id: 'due', stripe_customer_id: 'cus_1' }] })
    await deleteDueAccounts(svc, NOW)
    expect(stripe.customers.del).toHaveBeenCalledWith('cus_1')
  })

  it('keeps the account for a retry when Stripe fails, so nobody is billed without an account', async () => {
    stripe.customers.del.mockRejectedValue(new Error('stripe down'))
    const { svc, state } = setup({ users: [{ id: 'due', stripe_customer_id: 'cus_1' }] })
    expect(await deleteDueAccounts(svc, NOW)).toEqual({ deleted: 0, postponed: 0, failed: 1 })
    expect(state.deletedAuthUsers).toEqual([])
    expect(state.tables.account_deletion_requests).toHaveLength(2)
  })

  it('finishes a retry when the Stripe customer is already gone', async () => {
    stripe.customers.del.mockRejectedValue(
      Object.assign(new Error('No such customer'), { code: 'resource_missing' })
    )
    const { svc } = setup({ users: [{ id: 'due', stripe_customer_id: 'cus_1' }] })
    expect((await deleteDueAccounts(svc, NOW)).deleted).toBe(1)
  })

  it('postpones an account that still has an upcoming lesson', async () => {
    const { svc, state } = setup({
      lessons: [{ learner_id: 'x', tutor_id: 'due', status: 'scheduled', scheduled_at: FUTURE }],
    })
    expect(await deleteDueAccounts(svc, NOW)).toEqual({ deleted: 0, postponed: 1, failed: 0 })
    expect(state.deletedAuthUsers).toEqual([])
  })

  it('carries on with other accounts when one fails', async () => {
    stripe.customers.del.mockRejectedValue(new Error('stripe down'))
    const { svc, state } = setup({
      users: [{ id: 'due', stripe_customer_id: 'cus_1' }, { id: 'due2', stripe_customer_id: null }],
      account_deletion_requests: [
        { user_id: 'due', scheduled_for: PAST },
        { user_id: 'due2', scheduled_for: PAST },
      ],
    })
    expect(await deleteDueAccounts(svc, NOW)).toEqual({ deleted: 1, postponed: 0, failed: 1 })
    expect(state.deletedAuthUsers).toEqual(['due2'])
  })

  it('throws when the requests cannot be read, so the run shows as failed', async () => {
    const { svc, state } = setup()
    state.failOn.add('account_deletion_requests')
    await expect(deleteDueAccounts(svc, NOW)).rejects.toThrow('account_deletion_requests failed')
  })
})

describe('findDeletionBlocker', () => {
  it('ignores past and canceled lessons', async () => {
    const { svc } = setup({
      lessons: [
        { learner_id: 'due', tutor_id: 't', status: 'scheduled', scheduled_at: PAST },
        { learner_id: 'due', tutor_id: 't', status: 'canceled', scheduled_at: FUTURE },
      ],
    })
    expect(await findDeletionBlocker(svc, 'due', NOW)).toBeNull()
  })

  it.each(['pending', 'failed'])('blocks a tutor who is still owed a %s payout', async (status) => {
    const { svc } = setup({ tutor_payouts: [{ tutor_id: 'due', status }] })
    expect(await findDeletionBlocker(svc, 'due', NOW)).toBe('unpaid_payouts')
  })

  it('allows a tutor whose payouts are all paid', async () => {
    const { svc } = setup({ tutor_payouts: [{ tutor_id: 'due', status: 'paid' }] })
    expect(await findDeletionBlocker(svc, 'due', NOW)).toBeNull()
  })

  it('throws instead of guessing when lessons cannot be read', async () => {
    const { svc, state } = setup()
    state.failOn.add('lessons')
    await expect(findDeletionBlocker(svc, 'due', NOW)).rejects.toThrow('lessons failed')
  })
})

describe('stopRenewals', () => {
  it('sets every live subscription to end at the period end', async () => {
    stripe.subscriptions.list.mockResolvedValue({ data: [{ id: 'sub_1' }, { id: 'sub_2' }] })
    await stopRenewals('cus_1')
    expect(stripe.subscriptions.update.mock.calls).toEqual([
      ['sub_1', { cancel_at_period_end: true }],
      ['sub_2', { cancel_at_period_end: true }],
    ])
  })
})
