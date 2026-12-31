'use client'

import { useState, useMemo, useEffect, useCallback, useRef } from 'react'
import { ArrowDown, ArrowUp, Check, X } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { submitExerciseAttempt } from '@/lib/actions/exercises'
import type { CourseExercise } from '@/lib/types/database'
import { Countdown, ExerciseCard, Feedback, exerciseText } from './exercise-parts'

interface ReorderProps {
  exercise: CourseExercise
  locale: string
  testMode?: boolean
  onComplete: (score: number) => void
}

function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return shuffled
}

export function Reorder({ exercise, locale, testMode: _testMode, onComplete }: ReorderProps) {
  const t = useTranslations('exercises')
  const correctOrder = exercise.correct_answer.split('|')
  const initialItems = useMemo(
    () => shuffleArray(exercise.options as string[]),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [exercise.id]
  )
  const [items, setItems] = useState<string[]>(initialItems)
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null)
  const [submitted, setSubmitted] = useState(false)
  const [positionResults, setPositionResults] = useState<boolean[]>([])
  const [timeLeft, setTimeLeft] = useState<number | null>(
    exercise.time_limit_seconds ?? null
  )

  const { question, explanation } = exerciseText(exercise, locale)

  const handleSubmitRef = useRef<() => void>(() => {})

  // Timer countdown
  useEffect(() => {
    if (timeLeft === null || timeLeft <= 0 || submitted) return
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev === null || prev <= 1) {
          clearInterval(interval)
          setTimeout(() => handleSubmitRef.current(), 0)
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(interval)
  }, [timeLeft, submitted])

  function handleItemClick(index: number) {
    if (submitted) return

    if (selectedIndex === null) {
      setSelectedIndex(index)
    } else if (selectedIndex === index) {
      setSelectedIndex(null)
    } else {
      // Swap the two items
      const newItems = [...items]
      ;[newItems[selectedIndex], newItems[index]] = [
        newItems[index],
        newItems[selectedIndex],
      ]
      setItems(newItems)
      setSelectedIndex(null)
    }
  }

  function moveItem(index: number, direction: 'up' | 'down') {
    if (submitted) return

    const targetIndex = direction === 'up' ? index - 1 : index + 1
    if (targetIndex < 0 || targetIndex >= items.length) return

    const newItems = [...items]
    ;[newItems[index], newItems[targetIndex]] = [
      newItems[targetIndex],
      newItems[index],
    ]
    setItems(newItems)
    setSelectedIndex(null)
  }

  const handleSubmit = useCallback(() => {
    if (submitted) return

    const results = items.map((item, i) => item === correctOrder[i])
    const correctCount = results.filter(Boolean).length
    const score = Math.round((correctCount / items.length) * 100)

    setPositionResults(results)
    setSubmitted(true)

    submitExerciseAttempt({
      exerciseId: exercise.id,
      score,
      timeSpentSeconds: exercise.time_limit_seconds
        ? exercise.time_limit_seconds - (timeLeft ?? 0)
        : 0,
      hintsUsed: 0,
      attempts: 1,
      answerData: { order: items },
    }).catch(() => {
      // silently handle tracking errors
    })

    onComplete(score)
  }, [submitted, items, correctOrder, exercise, timeLeft, onComplete])

  handleSubmitRef.current = handleSubmit

  const correctCount = positionResults.filter(Boolean).length
  const allCorrect = submitted && correctCount === items.length

  return (
    <ExerciseCard
      kind={t('kinds.reorder')}
      question={question}
      aside={timeLeft !== null && !submitted && <Countdown seconds={timeLeft} />}
    >
      {!submitted && <p className="text-base text-muted-foreground">{t('reorderHelp')}</p>}

      <ol className="space-y-2.5">
        {items.map((item, index) => (
          <li
            key={`${item}-${index}`}
            className={cn(
              'flex min-h-13 items-center rounded-2xl border pr-1',
              submitted
                ? positionResults[index]
                  ? 'border-success bg-success/10'
                  : 'border-destructive bg-destructive/10'
                : selectedIndex === index
                  ? 'border-primary bg-accent'
                  : 'border-input'
            )}
          >
            <button
              type="button"
              onClick={() => handleItemClick(index)}
              aria-pressed={selectedIndex === index}
              disabled={submitted}
              className="flex min-h-13 min-w-0 flex-1 items-center gap-3 rounded-2xl px-4 py-3 text-left text-base font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <span className="w-5 shrink-0 text-muted-foreground tabular-nums">{index + 1}</span>
              <span className="min-w-0 break-words">{item}</span>
            </button>

            {submitted ? (
              positionResults[index] ? (
                <Check className="mr-3 size-5 shrink-0 text-success" aria-label={t('correct')} />
              ) : (
                <X className="mr-3 size-5 shrink-0 text-destructive" aria-label={t('wrong')} />
              )
            ) : (
              <>
                <Button
                  variant="ghost"
                  size="icon-lg"
                  onClick={() => moveItem(index, 'up')}
                  disabled={index === 0}
                  aria-label={t('moveUp', { item })}
                >
                  <ArrowUp className="size-5" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon-lg"
                  onClick={() => moveItem(index, 'down')}
                  disabled={index === items.length - 1}
                  aria-label={t('moveDown', { item })}
                >
                  <ArrowDown className="size-5" />
                </Button>
              </>
            )}
          </li>
        ))}
      </ol>

      <Feedback
        show={submitted}
        tone={allCorrect ? 'good' : correctCount > 0 ? 'partial' : 'bad'}
        title={
          allCorrect
            ? t('correct')
            : correctCount > 0
              ? t('partial', { correct: correctCount, total: items.length })
              : t('wrong')
        }
        answer={allCorrect ? undefined : { label: t('correctOrder'), text: correctOrder.join(' → ') }}
        explanation={explanation}
      />

      {!submitted && (
        <Button size="xl" onClick={handleSubmit}>
          {t('check')}
        </Button>
      )}
    </ExerciseCard>
  )
}
