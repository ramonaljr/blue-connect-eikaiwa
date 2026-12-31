import { describe, expect, it } from 'vitest'
import { chooseNextStep, practiceWeek } from '@/lib/next-step'

const now = new Date('2026-12-31T03:00:00Z') // noon in Tokyo

describe('chooseNextStep', () => {
  const base = { lessonAt: null, hasCourse: false, hasConversation: false, now }

  it('starts new learners with a first conversation', () => {
    expect(chooseNextStep(base)).toBe('first')
  })

  it('puts a lesson first only within 24 hours', () => {
    expect(chooseNextStep({ ...base, hasCourse: true, lessonAt: '2027-01-01T02:00:00Z' })).toBe('lesson')
    expect(chooseNextStep({ ...base, hasCourse: true, lessonAt: '2027-01-02T03:00:00Z' })).toBe('course')
  })

  it('prefers an open course over an old conversation', () => {
    expect(chooseNextStep({ ...base, hasCourse: true, hasConversation: true })).toBe('course')
    expect(chooseNextStep({ ...base, hasConversation: true })).toBe('chat')
  })
})

describe('practiceWeek', () => {
  it('counts days in the learner\'s time zone', () => {
    // 16:00 UTC on the 29th is already the 30th in Tokyo.
    const week = practiceWeek(['2026-12-29T16:00:00Z'], 'Asia/Tokyo', now)
    expect(week.map((day) => day.done)).toEqual([false, false, false, false, false, true, false])
  })
})
