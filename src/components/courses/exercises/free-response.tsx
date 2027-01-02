'use client'

import { useState, useRef } from 'react'
import { useTranslations } from 'next-intl'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { submitExerciseAttempt } from '@/lib/actions/exercises'
import type { CourseExercise } from '@/lib/types/database'
import { ErrorNote, ExerciseCard, Feedback, Labelled, exerciseText } from './exercise-parts'

interface FreeResponseProps {
  exercise: CourseExercise
  locale: string
  testMode?: boolean
  onComplete: (score: number) => void
}

interface GradeError {
  original: string
  corrected: string
  type: 'grammar' | 'vocabulary' | 'usage'
}

interface GradeResult {
  score: number
  corrected: string
  errors: GradeError[]
  feedback: string
  feedback_ja: string
  praise: string
}

function getScoreColor(score: number) {
  if (score >= 70) return 'text-success '
  if (score >= 50) return 'text-primary '
  return 'text-destructive '
}

function getScoreBg(score: number) {
  if (score >= 70) return 'bg-success/10 border-success/40 '
  if (score >= 50) return 'bg-accent border-border '
  return 'bg-destructive/10 border-destructive/40 '
}

function getErrorBadgeVariant(type: string) {
  switch (type) {
    case 'grammar':
      return 'destructive' as const
    case 'vocabulary':
      return 'secondary' as const
    case 'usage':
      return 'outline' as const
    default:
      return 'outline' as const
  }
}

function renderStars(score: number) {
  const stars = Math.round(score / 20)
  return Array.from({ length: 5 }, (_, i) => (
    <span key={i} className={i < stars ? 'text-primary' : 'text-muted-foreground/30'}>
      ★
    </span>
  ))
}

export function FreeResponse({ exercise, locale, testMode: _testMode, onComplete }: FreeResponseProps) {
  const t = useTranslations('exercises')
  const { question, explanation } = exerciseText(exercise, locale)

  const [answer, setAnswer] = useState('')
  const [grading, setGrading] = useState(false)
  const [result, setResult] = useState<GradeResult | null>(null)
  const [completed, setCompleted] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const startTimeRef = useRef(Date.now())

  async function handleSubmit() {
    if (!answer.trim()) return

    setGrading(true)
    setError(null)

    try {
      const response = await fetch('/api/ai/grade', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          answer: answer.trim(),
          question: exercise.question,
          referenceAnswer: exercise.correct_answer,
          level: 'B1',
        }),
      })

      if (!response.ok) {
        throw new Error('Grading failed')
      }

      const gradeResult: GradeResult = await response.json()
      setResult(gradeResult)

      if (!completed) {
        setCompleted(true)
        const timeSpent = Math.round((Date.now() - startTimeRef.current) / 1000)

        const submitResult = await submitExerciseAttempt({
          exerciseId: exercise.id,
          score: gradeResult.score,
          timeSpentSeconds: timeSpent,
          hintsUsed: 0,
          attempts: 1,
          answerData: {
            answer: answer.trim(),
            gradeResult,
          },
        })

        if (submitResult.error) {
          setError(t('saveFailed'))
        }

        onComplete(gradeResult.score)
      }
    } catch {
      setError(t('markFailed'))
    } finally {
      setGrading(false)
    }
  }

  function handleRetry() {
    setAnswer('')
    setResult(null)
    setError(null)
    startTimeRef.current = Date.now()
  }

  const feedback = result && ((locale === 'ja' && result.feedback_ja) || result.feedback)

  return (
    <ExerciseCard kind={t('kinds.free_response')} question={question} aside={<span>{t('aiMarked')}</span>}>
      {!result && (
        <Textarea
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          placeholder={t('answerPlaceholder')}
          aria-label={t('yourAnswer')}
          rows={5}
          disabled={grading}
          className="min-h-36 resize-none rounded-2xl px-4 py-3 text-base md:text-base"
        />
      )}

      <Feedback
        show={result !== null}
        tone={!result || result.score < 50 ? 'bad' : result.score >= 70 ? 'good' : 'partial'}
        title={
          result
            ? `${t(result.score >= 70 ? 'good' : result.score >= 50 ? 'close' : 'low')}  ${result.score} / 100`
            : ''
        }
        explanation={explanation}
      />

      {result && (
        <div className="space-y-5">
          <Labelled label={t('yourAnswer')}>{answer}</Labelled>
          <Labelled label={t('corrected')}>
            <span className="font-medium">{result.corrected}</span>
          </Labelled>
          {result.errors.length > 0 && (
            <Labelled label={t('fixes')}>
              <ul className="divide-y divide-border border-y border-border">
                {result.errors.map((item, i) => (
                  <li key={i} className="py-3">
                    <p>
                      <del className="text-destructive">{item.original}</del>
                      <span aria-hidden> → </span>
                      <ins className="font-medium no-underline">{item.corrected}</ins>
                    </p>
                    {t.has(`errorTypes.${item.type}`) && (
                      <p className="text-[0.9375rem] text-muted-foreground">{t(`errorTypes.${item.type}`)}</p>
                    )}
                  </li>
                ))}
              </ul>
            </Labelled>
          )}
          <Labelled label={t('feedback')}>
            {feedback}
            {/* The marker writes its praise in Japanese only. */}
            {locale === 'ja' && result.praise && <p className="mt-2">{result.praise}</p>}
          </Labelled>
        </div>
      )}

      {error && <ErrorNote>{error}</ErrorNote>}

      {result ? (
        <Button size="xl" variant="outline" onClick={handleRetry}>
          {t('retry')}
        </Button>
      ) : (
        <Button size="xl" onClick={handleSubmit} disabled={!answer.trim() || grading}>
          {grading ? t('marking') : t('check')}
        </Button>
      )}
    </ExerciseCard>
  )
}
