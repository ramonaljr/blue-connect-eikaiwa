'use client'

import { useTranslations } from 'next-intl'
import type { CourseExercise } from '@/lib/types/database'
import { MultipleChoice } from './exercises/multiple-choice'
import { FillBlank } from './exercises/fill-blank'
import { FreeResponse } from './exercises/free-response'
import { AudioExercise } from './exercises/audio-exercise'
import { ConversationExercise } from './exercises/conversation-exercise'
import { Matching } from './exercises/matching'
import { Reorder } from './exercises/reorder'

interface ExerciseRendererProps {
  exercise: CourseExercise
  locale: string
  testMode?: boolean
  onComplete: (score: number) => void
}

export function ExerciseRenderer({ exercise, locale, testMode, onComplete }: ExerciseRendererProps) {
  const t = useTranslations('exercises')
  switch (exercise.type) {
    case 'multiple_choice':
      return <MultipleChoice exercise={exercise} locale={locale} testMode={testMode} onComplete={onComplete} />
    case 'fill_blank':
      return <FillBlank exercise={exercise} locale={locale} testMode={testMode} onComplete={onComplete} />
    case 'free_response':
      return <FreeResponse exercise={exercise} locale={locale} testMode={testMode} onComplete={onComplete} />
    case 'audio':
      return <AudioExercise exercise={exercise} locale={locale} testMode={testMode} onComplete={onComplete} />
    case 'conversation':
      return <ConversationExercise exercise={exercise} locale={locale} testMode={testMode} onComplete={onComplete} />
    case 'matching':
      return <Matching exercise={exercise} locale={locale} testMode={testMode} onComplete={onComplete} />
    case 'reorder':
      return <Reorder exercise={exercise} locale={locale} testMode={testMode} onComplete={onComplete} />
    default:
      return (
        <p className="rounded-[2rem] bg-secondary px-6 py-10 text-base text-muted-foreground">
          {t('unsupported')}
        </p>
      )
  }
}
