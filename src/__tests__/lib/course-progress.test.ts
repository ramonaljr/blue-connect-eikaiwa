import { describe, expect, it } from 'vitest'
import { courseProgress } from '@/lib/course-progress'

describe('courseProgress', () => {
  it('does not finish a course after one unit', () => {
    expect(courseProgress(4, [{ status: 'completed' }])).toEqual({ status: 'in_progress', percent: 25 })
  })

  it('finishes when every unit is done', () => {
    expect(courseProgress(2, [{ status: 'completed' }, { status: 'completed' }])).toEqual({ status: 'completed', percent: 100 })
  })

  it('handles untouched courses and courses without units', () => {
    expect(courseProgress(4, []).status).toBe('not_started')
    expect(courseProgress(0, [{ status: 'in_progress' }])).toEqual({ status: 'in_progress', percent: 0 })
  })
})
