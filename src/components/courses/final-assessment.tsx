'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { useTranslations } from 'next-intl'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { ExerciseRenderer } from './exercise-renderer'
import { AssessmentResults } from './assessment-results'
import { Countdown } from './exercises/exercise-parts'
import type { CourseExercise } from '@/lib/types/database'

interface FinalAssessmentProps {
  exercises: CourseExercise[]
  courseId: string
  locale: string
  onComplete: (passed: boolean, score: number) => void
}

const TIME_LIMIT_SECONDS = 30 * 60 // 30 minutes
const PASSING_SCORE = 70

export function FinalAssessment({
  exercises,
  courseId,
  locale,
  onComplete,
}: FinalAssessmentProps) {
  const t = useTranslations('courseTest')
  const [phase, setPhase] = useState<'start' | 'active' | 'results'>('start')
  const [currentIndex, setCurrentIndex] = useState(0)
  const [scores, setScores] = useState<number[]>([])
  const [startTime, setStartTime] = useState<number>(0)
  const [timeRemaining, setTimeRemaining] = useState(TIME_LIMIT_SECONDS)
  const [timeTaken, setTimeTaken] = useState(0)

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const finishAssessment = useCallback(
    (finalScores: number[]) => {
      if (timerRef.current) {
        clearInterval(timerRef.current)
        timerRef.current = null
      }
      const elapsed = Math.round((Date.now() - startTime) / 1000)
      setTimeTaken(elapsed)
      setScores(finalScores)
      setPhase('results')
    },
    [startTime]
  )

  // Timer countdown
  useEffect(() => {
    if (phase !== 'active') return

    timerRef.current = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          // Time's up: fill remaining scores with 0 and finish
          const remaining = exercises.length - scores.length
          const finalScores = [
            ...scores,
            ...Array<number>(remaining).fill(0),
          ]
          finishAssessment(finalScores)
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [phase, scores, exercises.length, finishAssessment])

  function handleStart() {
    setPhase('active')
    setStartTime(Date.now())
    setCurrentIndex(0)
    setScores([])
    setTimeRemaining(TIME_LIMIT_SECONDS)
  }

  function handleExerciseComplete(score: number) {
    const newScores = [...scores, score]
    setScores(newScores)

    if (newScores.length >= exercises.length) {
      finishAssessment(newScores)
    } else {
      setCurrentIndex((prev) => prev + 1)
    }
  }

  function handleRetake() {
    setPhase('start')
    setCurrentIndex(0)
    setScores([])
    setTimeRemaining(TIME_LIMIT_SECONDS)
    setTimeTaken(0)
  }

  // Start screen
  if (phase === 'start') {
    return (
      <section className="mx-auto max-w-3xl rounded-[2rem] bg-ink p-6 text-ink-foreground md:p-10">
        <h2 className="text-2xl font-bold md:text-3xl">{t('finalTitle')}</h2>
        <p className="mt-2 text-base text-ink-muted md:text-lg">{t('finalBody')}</p>
        <dl className="mt-8 flex flex-wrap gap-x-12 gap-y-5">
          {[
            [t('questions'), exercises.length],
            [t('limit'), t('minutes', { count: TIME_LIMIT_SECONDS / 60 })],
            [t('pass'), t('passValue', { score: PASSING_SCORE })],
          ].map(([label, value]) => (
            <div key={label}>
              <dt className="text-base text-ink-muted">{label}</dt>
              <dd className="text-xl font-bold tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
        <Button size="xl" className="mt-8 bg-ink-foreground text-ink hover:bg-ink-foreground/90" onClick={handleStart}>
          {t('start')}
        </Button>
      </section>
    )
  }

  // Results screen
  if (phase === 'results') {
    const avgScore =
      scores.length > 0
        ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
        : 0
    const passed = avgScore >= PASSING_SCORE

    return (
      <AssessmentResults
        scores={scores}
        exercises={exercises}
        timeTaken={timeTaken}
        passingScore={PASSING_SCORE}
        onRetake={handleRetake}
        onComplete={() => onComplete(passed, avgScore)}
        courseId={courseId}
      />
    )
  }

  // Active assessment
  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="flex items-center justify-between gap-4">
        <p className="text-base text-muted-foreground tabular-nums">
          {t('question', { current: currentIndex + 1, total: exercises.length })}
        </p>
        <Countdown seconds={timeRemaining} />
      </div>
      <Progress value={(currentIndex / exercises.length) * 100} aria-hidden className="h-2" />

      <ExerciseRenderer
        key={exercises[currentIndex].id}
        exercise={exercises[currentIndex]}
        locale={locale}
        onComplete={handleExerciseComplete}
      />
    </div>
  )
}
