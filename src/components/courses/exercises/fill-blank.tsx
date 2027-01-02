'use client'

import { useState, useRef, useCallback, useEffect } from 'react'
import { X } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import { submitExerciseAttempt } from '@/lib/actions/exercises'
import type { CourseExercise } from '@/lib/types/database'
import { ErrorNote, ExerciseCard, Feedback, exerciseText } from './exercise-parts'

interface FillBlankProps {
  exercise: CourseExercise
  locale: string
  testMode?: boolean
  onComplete: (score: number) => void
}

export function FillBlank({ exercise, locale, testMode: _testMode, onComplete }: FillBlankProps) {
  const t = useTranslations('exercises')
  const { question, explanation } = exerciseText(exercise, locale)

  const parts = question.split('___')
  const blankCount = parts.length - 1

  // Options can be: string[] of word-bank words, or string[][] of acceptable answers per blank
  const options = exercise.options as (string | string[])[]
  const hasWordBank = options.length > 0 && typeof options[0] === 'string'
  const wordBankWords = hasWordBank ? (options as string[]) : []

  // Acceptable answers per blank: if options contains arrays, use them; otherwise derive from correct_answer
  const correctAnswers = exercise.correct_answer.split('|').map((a) => a.trim())
  const acceptablePerBlank: string[][] = correctAnswers.map((answer, i) => {
    if (!hasWordBank && Array.isArray(options[i])) {
      return options[i] as string[]
    }
    return [answer]
  })

  const [answers, setAnswers] = useState<string[]>(Array(blankCount).fill(''))
  const [submitted, setSubmitted] = useState(false)
  const [blankResults, setBlankResults] = useState<boolean[]>([])
  const [usedWords, setUsedWords] = useState<string[]>([])
  const [completed, setCompleted] = useState(false)
  const [saveFailed, setSaveFailed] = useState(false)

  const startTimeRef = useRef(0)

  useEffect(() => {
    startTimeRef.current = Date.now()
  }, [])

  const inputRefs = useRef<(HTMLInputElement | null)[]>([])

  const allFilled = answers.every((a) => a.trim() !== '')

  const checkAnswer = useCallback(
    (answer: string, blankIndex: number): boolean => {
      const acceptable = acceptablePerBlank[blankIndex] ?? [
        correctAnswers[blankIndex],
      ]
      return acceptable.some(
        (acc) => acc.toLowerCase().trim() === answer.toLowerCase().trim()
      )
    },
    [acceptablePerBlank, correctAnswers]
  )

  async function handleSubmit() {
    const results = answers.map((answer, i) => checkAnswer(answer, i))
    setBlankResults(results)
    setSubmitted(true)

    const correctCount = results.filter(Boolean).length
    const score = Math.round((correctCount / blankCount) * 100)

    if (!completed) {
      setCompleted(true)
      const timeSpent = Math.round((Date.now() - startTimeRef.current) / 1000)

      const result = await submitExerciseAttempt({
        exerciseId: exercise.id,
        score,
        timeSpentSeconds: timeSpent,
        hintsUsed: 0,
        attempts: 1,
        answerData: {
          answers,
          blankResults: results,
          correctAnswers,
        },
      })

      if (result.error) {
        setSaveFailed(true)
      }

      onComplete(score)
    }
  }

  function updateAnswer(index: number, value: string) {
    setAnswers((prev) => {
      const next = [...prev]
      next[index] = value
      return next
    })
  }

  function fillNextBlank(word: string) {
    const nextEmptyIndex = answers.findIndex((a) => a.trim() === '')
    if (nextEmptyIndex === -1) return

    updateAnswer(nextEmptyIndex, word)
    setUsedWords((prev) => [...prev, word])
  }

  function clearBlank(index: number) {
    const removedWord = answers[index]
    updateAnswer(index, '')
    if (hasWordBank && removedWord) {
      setUsedWords((prev) => {
        const i = prev.indexOf(removedWord)
        if (i === -1) return prev
        const next = [...prev]
        next.splice(i, 1)
        return next
      })
    }
    // Focus the cleared input
    inputRefs.current[index]?.focus()
  }

  const correctCount = blankResults.filter(Boolean).length
  const allCorrect = submitted && correctCount === blankCount

  return (
    <ExerciseCard kind={t('kinds.fill_blank')}>
      <div className="text-xl leading-[3.25rem] font-bold md:text-2xl md:leading-[3.5rem]">
        {parts.map((part, i) => (
          <span key={i}>
            {part}
            {i < blankCount &&
              (submitted ? (
                <span
                  className={cn(
                    'mx-1 rounded-lg px-2.5 py-1',
                    blankResults[i] ? 'bg-success/10 text-success' : 'bg-destructive/10 text-destructive line-through'
                  )}
                >
                  {answers[i] || '—'}
                </span>
              ) : (
                <span className="mx-1 inline-flex items-center align-middle">
                  <Input
                    ref={(el) => {
                      inputRefs.current[i] = el
                    }}
                    value={answers[i]}
                    onChange={(e) => updateAnswer(i, e.target.value)}
                    aria-label={t('gap', { number: i + 1 })}
                    autoCapitalize="none"
                    autoComplete="off"
                    spellCheck={false}
                    className="h-11 w-36 rounded-xl text-center text-lg font-medium md:text-lg"
                  />
                  {hasWordBank && answers[i] && (
                    <Button
                      variant="ghost"
                      size="icon-lg"
                      onClick={() => clearBlank(i)}
                      aria-label={t('clearGap', { number: i + 1 })}
                    >
                      <X className="size-5" />
                    </Button>
                  )}
                </span>
              ))}
          </span>
        ))}
      </div>

      {hasWordBank && !submitted && (
        <div>
          <p className="text-base text-muted-foreground">{t('words')}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {wordBankWords.map((word, i) => (
              <button
                key={`${word}-${i}`}
                type="button"
                onClick={() => fillNextBlank(word)}
                disabled={usedWords.includes(word)}
                className="min-h-11 rounded-full border border-input px-5 text-base font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50 enabled:hover:border-primary enabled:hover:bg-accent disabled:border-border disabled:text-muted-foreground disabled:line-through"
              >
                {word}
              </button>
            ))}
          </div>
        </div>
      )}

      <Feedback
        show={submitted}
        tone={allCorrect ? 'good' : correctCount > 0 ? 'partial' : 'bad'}
        title={
          allCorrect
            ? t('correct')
            : correctCount > 0
              ? t('partial', { correct: correctCount, total: blankCount })
              : t('wrong')
        }
        answer={allCorrect ? undefined : { label: t('correctAnswer'), text: correctAnswers.join(', ') }}
        explanation={explanation}
      />
      {saveFailed && <ErrorNote>{t('saveFailed')}</ErrorNote>}

      {!submitted && (
        <Button size="xl" onClick={handleSubmit} disabled={!allFilled}>
          {t('check')}
        </Button>
      )}
    </ExerciseCard>
  )
}
