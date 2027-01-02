// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createFakeBillingDb } from '../helpers/fake-billing-db'

const mocks = vi.hoisted(() => ({
  userId: 'student-1',
  userDb: null as unknown as { from: (t: string) => unknown },
  serviceDb: null as unknown,
}))

vi.mock('@/lib/supabase/server', () => ({
  createClient: async () => ({
    from: (t: string) => mocks.userDb.from(t),
    auth: { getUser: async () => ({ data: { user: { id: mocks.userId } } }) },
  }),
}))
vi.mock('@/lib/supabase/service', () => ({ createServiceClient: () => mocks.serviceDb }))
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }))
vi.mock('@/lib/observability', () => ({ captureException: vi.fn(), captureEvent: vi.fn() }))

import { cancelLesson } from '@/lib/actions/lessons'

const HOUR = 60 * 60 * 1000
let fake: ReturnType<typeof createFakeBillingDb>

function lessonIn(hours: number, tutorRole = 'certified_tutor') {
  fake = createFakeBillingDb({
    lessons: [{
      id: 'lesson-1',
      learner_id: 'student-1',
      tutor_id: 'tutor-1',
      status: 'scheduled',
      scheduled_at: new Date(Date.now() + hours * HOUR).toISOString(),
    }],
    public_profiles: [{ id: 'tutor-1', role: tutorRole }],
  })
  // Same as the live rules: students cannot write credits.
  mocks.userDb = fake.client(['credits.insert'])
  mocks.serviceDb = fake.client()
}

beforeEach(() => {
  mocks.userId = 'student-1'
})

describe('cancelling a lesson', () => {
  it('returns the lesson 24 hours or more ahead', async () => {
    lessonIn(25)
    expect(await cancelLesson('lesson-1')).toEqual({ success: true })

    expect(fake.rows('lessons')[0]).toMatchObject({ status: 'canceled', credit_refund_amount: 1 })
    expect(fake.rows('credits')).toEqual([
      expect.objectContaining({ user_id: 'student-1', type: 'lesson_certified', amount: 1 }),
    ])
  })

  it.each([23, 3, 1])('returns nothing %i hours ahead', async (hours) => {
    lessonIn(hours)
    expect(await cancelLesson('lesson-1')).toEqual({ success: true })

    expect(fake.rows('lessons')[0]).toMatchObject({ status: 'canceled', credit_refund_amount: 0 })
    expect(fake.rows('credits')).toEqual([])
  })

  it('returns the lesson to the student when the tutor cancels late', async () => {
    lessonIn(3)
    mocks.userId = 'tutor-1'
    await cancelLesson('lesson-1')

    expect(fake.rows('lessons')[0]).toMatchObject({ canceled_by: 'tutor-1', credit_refund_amount: 1 })
    expect(fake.rows('credits')).toEqual([expect.objectContaining({ user_id: 'student-1', amount: 1 })])
  })

  it('returns a community credit for a community tutor', async () => {
    lessonIn(25, 'community_tutor')
    await cancelLesson('lesson-1')
    expect(fake.rows('credits')[0].type).toBe('lesson_community')
  })

  it('returns one credit when the student cancels twice at once', async () => {
    lessonIn(25)
    await Promise.all([cancelLesson('lesson-1'), cancelLesson('lesson-1')])
    expect(fake.rows('credits')).toHaveLength(1)
  })

  it('keeps the lesson booked when the credit could not be returned', async () => {
    lessonIn(25)
    fake.failOn.add('credits.insert')
    expect(await cancelLesson('lesson-1')).toHaveProperty('error')
    expect(fake.rows('lessons')[0].status).toBe('scheduled')
  })

  it('returns no credit when the cancellation could not be saved', async () => {
    lessonIn(25)
    fake.failOn.add('lessons.update')
    expect(await cancelLesson('lesson-1')).toHaveProperty('error')
    expect(fake.rows('credits')).toEqual([])
  })

  it("refuses someone else's lesson", async () => {
    lessonIn(25)
    mocks.userId = 'stranger'
    expect(await cancelLesson('lesson-1')).toEqual({ error: 'Unauthorized' })
    expect(fake.rows('lessons')[0].status).toBe('scheduled')
  })
})
