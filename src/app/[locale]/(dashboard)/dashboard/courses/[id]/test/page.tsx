import { requireAuth } from '@/lib/auth/guard'
import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { getTranslations } from 'next-intl/server'
import { EmptyState } from '@/components/layout/empty-state'
import { TestPrepMode } from '@/components/courses/test-prep-mode'
import type { CourseExercise } from '@/lib/types/database'

export default async function TestPrepPage({
  params,
}: {
  params: Promise<{ id: string; locale: string }>
}) {
  const { id, locale } = await params
  await requireAuth()
  const supabase = await createClient()

  const { data: course } = await supabase
    .from('courses')
    .select('title, title_ja, units:course_units(exercises:course_exercises(*))')
    .eq('id', id)
    .single()

  if (!course) notFound()

  const allExercises = (course.units ?? [])
    .flatMap((u: { exercises: CourseExercise[] }) => u.exercises ?? []) as CourseExercise[]

  if (allExercises.length === 0) {
    const t = await getTranslations('courseTest')
    return (
      <EmptyState title={t('noQuestions')} action={{ href: `/dashboard/courses/${id}`, label: t('backToCourse') }} />
    )
  }

  return (
    <TestPrepMode
      courseName={locale === 'ja' ? course.title_ja : course.title}
      exercises={allExercises}
      locale={locale}
    />
  )
}
