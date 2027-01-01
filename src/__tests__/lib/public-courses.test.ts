import { describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/supabase/server', () => ({ createClient: vi.fn() }))

import { sortCourses, type PublicCourse } from '@/lib/public-courses'

function course(category: string, units: number): PublicCourse {
  return { id: category, title: category, title_ja: category, description: null, description_ja: null, level: 'A1', category, course_units: [{ count: units }] }
}

describe('sortCourses', () => {
  it('marks a published course without units as in preparation', () => {
    expect(sortCourses([course('Foundations', 0)]).states.foundations).toBe('soon')
  })

  it('opens a course once it has units', () => {
    expect(sortCourses([course('TOEIC', 3)]).states.toeic).toBe('open')
  })

  it('hides a course that is not published', () => {
    expect(sortCourses([course('Foundations', 1)]).states.daily).toBe('hidden')
  })

  it('lists courses the site has no page for, and leaves AI and tutor programs alone', () => {
    const { states, extra } = sortCourses([course('Business', 2)])
    expect(extra.map((item) => item.category)).toEqual(['Business'])
    expect(states.chat).toBeUndefined()
    expect(states.tutor).toBeUndefined()
  })
})
