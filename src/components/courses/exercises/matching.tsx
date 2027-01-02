'use client'

import { useState, useMemo, useEffect, useCallback, useRef } from 'react'
import { useTranslations } from 'next-intl'
import { Button } from '@/components/ui/button'
import { submitExerciseAttempt } from '@/lib/actions/exercises'
import type { CourseExercise } from '@/lib/types/database'
import {
  Countdown,
  ExerciseCard,
  Feedback,
  exerciseText,
  optionClass,
  type OptionState,
} from './exercise-parts'

interface MatchingProps {
  exercise: CourseExercise
  locale: string
  testMode?: boolean
  onComplete: (score: number) => void
}

interface MatchPair {
  left: string
  right: string
}

function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return shuffled
}

export function Matching({ exercise, locale, testMode: _testMode, onComplete }: MatchingProps) {
  const t = useTranslations('exercises')
  const pairs = exercise.options as MatchPair[]
  const shuffledRight = useMemo(
    () => shuffleArray(pairs.map((p) => p.right)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [exercise.id]
  )
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null)
  const [matches, setMatches] = useState<Map<string, string>>(new Map())
  const [submitted, setSubmitted] = useState(false)
  const [results, setResults] = useState<Map<string, boolean>>(new Map())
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
          // Auto-submit on next tick when timer expires
          setTimeout(() => handleSubmitRef.current(), 0)
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(interval)
  }, [timeLeft, submitted])

  // Pairs are numbered by their place in the left column, so the two halves of
  // a match can be told apart without relying on colour.
  const pairNumber = (left: string) => pairs.findIndex((p) => p.left === left) + 1

  function stateOf(left: string | undefined): OptionState {
    if (left === undefined) return 'idle'
    if (submitted) return results.get(left) ? 'correct' : 'wrong'
    return matches.has(left) || selectedLeft === left ? 'selected' : 'idle'
  }

  function handleLeftClick(left: string) {
    if (submitted) return

    // If this left item is already matched, unmatch it
    if (matches.has(left)) {
      const newMatches = new Map(matches)
      newMatches.delete(left)
      setMatches(newMatches)
      setSelectedLeft(null)
      return
    }

    setSelectedLeft(selectedLeft === left ? null : left)
  }

  function handleRightClick(right: string) {
    if (submitted || selectedLeft === null) return

    // If this right item is already matched to something else, unmatch that first
    const newMatches = new Map(matches)
    for (const [left, matchedRight] of newMatches) {
      if (matchedRight === right) {
        newMatches.delete(left)
        break
      }
    }

    newMatches.set(selectedLeft, right)
    setMatches(newMatches)
    setSelectedLeft(null)
  }

  const handleSubmit = useCallback(() => {
    if (submitted) return

    const correctMap = new Map<string, string>()
    for (const pair of pairs) {
      correctMap.set(pair.left, pair.right)
    }

    const resultMap = new Map<string, boolean>()
    let correctCount = 0

    for (const pair of pairs) {
      const userMatch = matches.get(pair.left)
      const isCorrect = userMatch === correctMap.get(pair.left)
      resultMap.set(pair.left, isCorrect)
      if (isCorrect) correctCount++
    }

    const score = Math.round((correctCount / pairs.length) * 100)
    setResults(resultMap)
    setSubmitted(true)

    submitExerciseAttempt({
      exerciseId: exercise.id,
      score,
      timeSpentSeconds: exercise.time_limit_seconds
        ? exercise.time_limit_seconds - (timeLeft ?? 0)
        : 0,
      hintsUsed: 0,
      attempts: 1,
      answerData: Object.fromEntries(matches),
    }).catch(() => {
      // silently handle tracking errors
    })

    onComplete(score)
  }, [submitted, pairs, matches, exercise, timeLeft, onComplete])

  handleSubmitRef.current = handleSubmit

  const allMatched = matches.size === pairs.length
  const correctCount = Array.from(results.values()).filter(Boolean).length
  const allCorrect = submitted && correctCount === pairs.length

  return (
    <ExerciseCard
      kind={t('kinds.matching')}
      question={question}
      aside={timeLeft !== null && !submitted && <Countdown seconds={timeLeft} />}
    >
      {!submitted && <p className="text-base text-muted-foreground">{t('matchHelp')}</p>}

      <div className="grid grid-cols-2 gap-2.5 md:gap-4">
        <div className="space-y-2.5">
          {pairs.map((pair) => (
            <button
              key={pair.left}
              type="button"
              onClick={() => handleLeftClick(pair.left)}
              aria-pressed={selectedLeft === pair.left}
              disabled={submitted}
              className={optionClass(stateOf(pair.left))}
            >
              <span className="min-w-0 break-words">{pair.left}</span>
              {matches.has(pair.left) && <PairNumber number={pairNumber(pair.left)} />}
            </button>
          ))}
        </div>
        <div className="space-y-2.5">
          {shuffledRight.map((right) => {
            const left = Array.from(matches).find(([, r]) => r === right)?.[0]
            return (
              <button
                key={right}
                type="button"
                onClick={() => handleRightClick(right)}
                disabled={submitted}
                className={optionClass(stateOf(left))}
              >
                <span className="min-w-0 break-words">{right}</span>
                {left !== undefined && <PairNumber number={pairNumber(left)} />}
              </button>
            )
          })}
        </div>
      </div>

      <Feedback
        show={submitted}
        tone={allCorrect ? 'good' : correctCount > 0 ? 'partial' : 'bad'}
        title={
          allCorrect
            ? t('correct')
            : correctCount > 0
              ? t('partial', { correct: correctCount, total: pairs.length })
              : t('wrong')
        }
        explanation={explanation}
      />

      {!submitted && (
        <Button size="xl" onClick={handleSubmit} disabled={!allMatched}>
          {t('check')}
        </Button>
      )}
    </ExerciseCard>
  )
}

function PairNumber({ number }: { number: number }) {
  const t = useTranslations('exercises')
  return (
    <span
      role="img"
      aria-label={t('pair', { number })}
      className="grid size-6 shrink-0 place-items-center rounded-full bg-primary text-sm font-semibold text-primary-foreground tabular-nums"
    >
      {number}
    </span>
  )
}
