import { programKeys, programs, type ProgramKey } from '@/content/programs'
import { captureException } from '@/lib/observability'
import { createClient } from '@/lib/supabase/server'

export interface PublicCourse {
  id: string
  title: string
  title_ja: string
  description: string | null
  description_ja: string | null
  level: string
  category: string
  course_units: { count: number }[]
}

/** open: has materials. soon: published but still empty. hidden: not published. */
export type CourseState = 'open' | 'soon' | 'hidden'

export function sortCourses(courses: PublicCourse[]) {
  const states: Partial<Record<ProgramKey, CourseState>> = {}
  const known = new Set<string>()
  for (const key of programKeys) {
    const { category } = programs[key]
    if (!category) continue
    const matches = courses.filter((course) => course.category === category)
    known.add(category)
    if (!matches.length) states[key] = 'hidden'
    else states[key] = matches.some((course) => (course.course_units[0]?.count ?? 0) > 0) ? 'open' : 'soon'
  }
  return { states, extra: courses.filter((course) => !known.has(course.category)) }
}

// When the database cannot be reached the page still shows every program.
export async function getPublicCourses(): Promise<ReturnType<typeof sortCourses>> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('courses')
    .select('id, title, title_ja, description, description_ja, level, category, course_units(count)')
    .eq('is_published', true)
    .order('sort_order')
  if (error) {
    captureException(new Error(error.message), { scope: 'getPublicCourses' })
    return { states: {}, extra: [] }
  }
  return sortCourses(data as PublicCourse[])
}
