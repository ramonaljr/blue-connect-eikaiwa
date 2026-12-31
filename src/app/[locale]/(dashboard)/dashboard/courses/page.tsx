import { CoursesPageContent } from '@/components/courses/courses-page-content'
import { requireAuth } from '@/lib/auth/guard'
import { courseProgress } from '@/lib/course-progress'
import { createClient } from '@/lib/supabase/server'

export default async function CoursesPage() {
  const user = await requireAuth()
  const supabase = await createClient()
  const [{ data: courses }, { data: progress }] = await Promise.all([
    supabase.from('courses').select('*, course_units(id)').eq('is_published', true).order('sort_order'),
    supabase.from('learner_progress').select('course_id, status').eq('user_id', user.id).not('unit_id', 'is', null),
  ])

  const items = (courses ?? []).map(({ course_units, ...course }) => {
    const unitCount = (course_units as unknown[] | null)?.length ?? 0
    return {
      ...course,
      unitCount,
      progress: courseProgress(unitCount, (progress ?? []).filter((row) => row.course_id === course.id)),
    }
  })

  return <CoursesPageContent courses={items} userLevel={user.english_level} />
}
