'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { Lightbulb } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { Button } from '@/components/ui/button'
import { submitExerciseAttempt } from '@/lib/actions/exercises'
import type { CourseExercise } from '@/lib/types/database'
import {
  Countdown,
  ErrorNote,
  ExerciseCard,
  Feedback,
  OptionButton,
  exerciseText,
  type OptionState,
} from './exercise-parts'

interface MultipleChoiceProps {
  exercise: CourseExercise
  locale: string
  testMode?: boolean
  onComplete: (score: number) => void
}

export function MultipleChoice({ exercise, locale, testMode, onComplete }: MultipleChoiceProps) {
  const t = useTranslations('exercises')
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null)
  const [submitted, setSubmitted] = useState(false)
  const [isCorrect, setIsCorrect] = useState(false)
  const [hintsUsed, setHintsUsed] = useState(0)
  const [eliminatedOptions, setEliminatedOptions] = useState<string[]>([])
  const [attemptCount, setAttemptCount] = useState(1)
  const [timeRemaining, setTimeRemaining] = useState<number | null>(
    exercise.time_limit_seconds ?? null
  )
  const [completed, setCompleted] = useState(false)
  const [saveFailed, setSaveFailed] = useState(false)

  const startTimeRef = useRef(Date.now())
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const { question, explanation } = exerciseText(exercise, locale)
  const options = exercise.options as string[]

  const calculateScore = useCallback(
    (correct: boolean) => {
      if (!correct) return 0
      let maxScore = 100
      // Hints penalty
      if (hintsUsed >= 2) maxScore = Math.min(maxScore, 40)
      else if (hintsUsed === 1) maxScore = Math.min(maxScore, 70)
      // Retry penalty
      if (attemptCount >= 2) maxScore = Math.min(maxScore, 50)
      return maxScore
    },
    [hintsUsed, attemptCount]
  )

  const finalizeSubmission = useCallback(
    async (score: number) => {
      if (completed) return
      setCompleted(true)

      const timeSpent = Math.round((Date.now() - startTimeRef.current) / 1000)

      const result = await submitExerciseAttempt({
        exerciseId: exercise.id,
        score,
        timeSpentSeconds: timeSpent,
        hintsUsed,
        attempts: attemptCount,
        answerData: { selectedAnswer, isCorrect: score > 0 },
      })

      if (result.error) {
        setSaveFailed(true)
      }

      onComplete(score)
    },
    [completed, exercise.id, hintsUsed, attemptCount, selectedAnswer, onComplete]
  )

  // Timer countdown
  const hasTimer = timeRemaining !== null
  useEffect(() => {
    if (!hasTimer || completed) return

    timerRef.current = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev === null || prev <= 1) {
          if (timerRef.current) clearInterval(timerRef.current)
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [completed, hasTimer])

  // Auto-submit on timeout
  useEffect(() => {
    if (timeRemaining === 0 && !submitted) {
      handleSubmit()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeRemaining])

  const maxAttempts = testMode ? 1 : 2
  const maxHints = testMode ? 0 : 2

  function handleSubmit() {
    const correct =
      selectedAnswer?.toLowerCase() === exercise.correct_answer.toLowerCase()
    setIsCorrect(correct)
    setSubmitted(true)

    const score = calculateScore(correct)

    if (correct) {
      void finalizeSubmission(score)
    } else if (attemptCount >= maxAttempts) {
      void finalizeSubmission(0)
    }
  }

  function handleRetry() {
    setSelectedAnswer(null)
    setSubmitted(false)
    setIsCorrect(false)
    setAttemptCount((prev) => prev + 1)
  }

  function handleHint() {
    if (hintsUsed >= maxHints) return

    const wrongOptions = options.filter(
      (opt) =>
        opt.toLowerCase() !== exercise.correct_answer.toLowerCase() &&
        !eliminatedOptions.includes(opt)
    )

    if (wrongOptions.length === 0) return

    const toEliminate = wrongOptions[Math.floor(Math.random() * wrongOptions.length)]
    setEliminatedOptions((prev) => [...prev, toEliminate])
    setHintsUsed((prev) => prev + 1)

    // Clear selection if the eliminated option was selected
    if (selectedAnswer === toEliminate) {
      setSelectedAnswer(null)
    }
  }

  function optionState(option: string): OptionState {
    if (submitted && option.toLowerCase() === exercise.correct_answer.toLowerCase()) return 'correct'
    if (submitted && option === selectedAnswer) return 'wrong'
    if (eliminatedOptions.includes(option)) return 'removed'
    return option === selectedAnswer ? 'selected' : 'idle'
  }

  const bestPossible = calculateScore(true)

  return (
    <ExerciseCard
      kind={t('kinds.multiple_choice')}
      question={question}
      aside={
        <>
          {!submitted && !completed && hintsUsed < maxHints && (
            <Button variant="ghost" size="lg" className="text-base text-foreground" onClick={handleHint}>
              <Lightbulb className="size-5" />
              {t('hint', { count: maxHints - hintsUsed })}
            </Button>
          )}
          {timeRemaining !== null && <Countdown seconds={timeRemaining} />}
        </>
      }
    >
      <div className="grid gap-2.5">
        {options.map((option, i) => (
          <OptionButton
            key={i}
            state={optionState(option)}
            disabled={submitted || eliminatedOptions.includes(option)}
            onClick={() => setSelectedAnswer(option)}
          >
            {option}
          </OptionButton>
        ))}
      </div>

      {!submitted && bestPossible < 100 && (
        <p className="text-base text-muted-foreground">{t('cap', { max: bestPossible })}</p>
      )}

      <Feedback
        show={submitted}
        tone={isCorrect ? 'good' : 'bad'}
        title={isCorrect ? t('correct') : t('wrong')}
        explanation={testMode ? null : explanation}
      />
      {saveFailed && <ErrorNote>{t('saveFailed')}</ErrorNote>}

      {!submitted && !completed && (
        <Button size="xl" onClick={handleSubmit} disabled={!selectedAnswer}>
          {t('check')}
        </Button>
      )}
      {submitted && !isCorrect && !completed && attemptCount < maxAttempts && (
        <Button size="xl" onClick={handleRetry}>
          {t('retry')}
        </Button>
      )}
    </ExerciseCard>
  )
}
