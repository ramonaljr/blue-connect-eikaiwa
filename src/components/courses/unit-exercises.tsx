'use client'

import { useTranslations } from 'next-intl'
import { ExerciseRenderer } from '@/components/courses/exercise-renderer'
import type { CourseExercise } from '@/lib/types/database'

interface UnitExercisesProps {
  exercises: CourseExercise[]
  locale: string
}

export function UnitExercises({ exercises, locale }: UnitExercisesProps) {
  const t = useTranslations('unitPage')

  return (
    <section className="space-y-5">
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="text-xl font-bold">{t('exercises')}</h2>
        <p className="text-base text-muted-foreground">{t('count', { count: exercises.length })}</p>
      </div>
      {exercises.map((exercise) => (
        <ExerciseRenderer
          key={exercise.id}
          exercise={exercise}
          locale={locale}
          onComplete={() => {
            // Score tracking handled by exercise components via server actions
          }}
        />
      ))}
    </section>
  )
}
