'use client'

import { useState, useEffect, useTransition } from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { BookOpen, CheckCircle, ArrowRight } from 'lucide-react'
import { generateLessonReviewExercises } from '@/lib/actions/lesson-ai-review'

interface LessonReviewExercisesProps {
  lessonId: string
}

export function LessonReviewExercises({ lessonId }: LessonReviewExercisesProps) {
  const t = useTranslations('lessonRoom.exercises')
  const locale = useLocale()
  const [exercises, setExercises] = useState<Array<{
    type: string; question: string; question_ja: string
    options: string[]; correct_answer: string
    explanation: string; explanation_ja: string
  }>>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null)
  const [showExplanation, setShowExplanation] = useState(false)
  const [isPending, startTransition] = useTransition()

  useEffect(() => {
    startTransition(async () => {
      const result = await generateLessonReviewExercises(lessonId)
      if ('data' in result) setExercises(result.data)
    })
  }, [lessonId])

  if (isPending && exercises.length === 0) {
    return (
      <Card className="border-border bg-card">
        <CardContent className="py-6 text-center text-sm text-muted-foreground">
          {t('loading')}
        </CardContent>
      </Card>
    )
  }

  if (exercises.length === 0) return null

  const isComplete = currentIndex >= exercises.length

  if (isComplete) {
    return (
      <Card className="border-success/40 bg-success/10">
        <CardContent className="pt-6 text-center">
          <CheckCircle className="mx-auto mb-3 h-12 w-12 text-success" />
          <p className="font-medium text-foreground">{t('completeTitle')}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {t('completeBody')}
          </p>
        </CardContent>
      </Card>
    )
  }

  const current = exercises[currentIndex]
  const isCorrect = selectedAnswer === current.correct_answer

  return (
    <Card className="border-border bg-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base text-foreground tabular-nums">
          <BookOpen className="h-5 w-5" />
          {t('title', { current: currentIndex + 1, total: exercises.length })}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="font-medium text-foreground">{current.question}</p>
        {locale === 'ja' && current.question_ja && (
          <p className="text-sm text-muted-foreground">{current.question_ja}</p>
        )}
        <div className="space-y-2">
          {current.options.map((opt) => (
            <Button
              key={opt}
              variant={
                selectedAnswer === opt
                  ? isCorrect ? 'default' : 'destructive'
                  : 'outline'
              }
              className="w-full justify-start"
              disabled={showExplanation}
              onClick={() => { setSelectedAnswer(opt); setShowExplanation(true) }}
            >
              {opt}
            </Button>
          ))}
        </div>
        {showExplanation && (
          <div className="rounded-md border border-border bg-muted p-3 text-sm">
            <p className="font-medium text-foreground">{isCorrect ? t('correct') : t('incorrect')}</p>
            <p className="mt-1 text-muted-foreground">
              {locale === 'ja' ? current.explanation_ja : current.explanation}
            </p>
            <Button
              size="sm"
              className="mt-2"
              onClick={() => { setCurrentIndex(currentIndex + 1); setSelectedAnswer(null); setShowExplanation(false) }}
            >
              {t('next')} <ArrowRight className="ml-1 h-3 w-3" />
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
