'use client'

import { useState, useMemo, useEffect, useRef } from 'react'
import { ChevronDown, CircleCheck, CircleX } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { CourseExercise } from '@/lib/types/database'
import { exerciseText, formatTime } from './exercises/exercise-parts'

interface AssessmentResultsProps {
  scores: number[]
  exercises: CourseExercise[]
  timeTaken: number
  passingScore: number
  onRetake: () => void
  onComplete: () => void
  courseId: string
}

const COOLDOWN_KEY_PREFIX = 'assessment_last_attempt_'
const COOLDOWN_HOURS = 24

export function AssessmentResults({
  scores,
  exercises,
  timeTaken,
  passingScore,
  onRetake,
  onComplete,
  courseId,
}: AssessmentResultsProps) {
  const t = useTranslations('courseTest')
  const tSkills = useTranslations('skills')
  const locale = useLocale()
  const [showDetails, setShowDetails] = useState(false)

  const averageScore = useMemo(() => {
    if (scores.length === 0) return 0
    return Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
  }, [scores])

  const passed = averageScore >= passingScore

  // Skill area breakdown
  const skillBreakdown = useMemo(() => {
    const grouped: Record<string, { total: number; count: number }> = {}
    exercises.forEach((ex, i) => {
      const area = ex.skill_area || 'general'
      if (!grouped[area]) grouped[area] = { total: 0, count: 0 }
      grouped[area].total += scores[i] ?? 0
      grouped[area].count += 1
    })
    return Object.entries(grouped).map(([area, { total, count }]) => ({
      area,
      average: Math.round(total / count),
    }))
  }, [exercises, scores])

  // Cooldown check for retake
  const nowRef = useRef(0)
  const [cooldownActive, setCooldownActive] = useState(false)

  useEffect(() => {
    nowRef.current = Date.now()
    const key = COOLDOWN_KEY_PREFIX + courseId
    const lastAttempt = localStorage.getItem(key)
    if (lastAttempt) {
      const elapsed = nowRef.current - parseInt(lastAttempt, 10)
      setCooldownActive(elapsed < COOLDOWN_HOURS * 60 * 60 * 1000)
    }
  }, [courseId])

  // Save attempt timestamp when results are shown (for failed attempts)
  useEffect(() => {
    if (!passed && typeof window !== 'undefined') {
      localStorage.setItem(
        COOLDOWN_KEY_PREFIX + courseId,
        (nowRef.current || Date.now()).toString()
      )
    }
  }, [passed, courseId])

  const skillName = (area: string) => (tSkills.has(area) ? tSkills(area) : area === 'general' ? t('general') : area)

  return (
    <div className="mx-auto max-w-3xl">
      <section className="rounded-[2rem] bg-ink p-6 text-ink-foreground md:p-10">
        <h2 className="text-2xl font-bold md:text-3xl">{passed ? t('passed') : t('failed')}</h2>
        <p className="mt-6 text-6xl font-bold tabular-nums">{averageScore}%</p>
        <p className="mt-2 text-base text-ink-muted">
          {t('passMark', { score: passingScore })} ・ {t('time')} {formatTime(timeTaken)}
        </p>
        <Button
          size="xl"
          className="mt-8 bg-ink-foreground text-ink hover:bg-ink-foreground/90"
          onClick={passed ? onComplete : onRetake}
          disabled={!passed && cooldownActive}
        >
          {passed ? t('finish') : t('retake')}
        </Button>
        {!passed && cooldownActive && <p className="mt-3 text-base text-ink-muted">{t('cooldown')}</p>}
      </section>

      <section className="mt-10">
        <h3 className="text-xl font-bold">{t('bySkill')}</h3>
        <dl className="mt-4 space-y-4">
          {skillBreakdown.map(({ area, average }) => (
            <div key={area} className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1.5 text-base">
              <dt>{skillName(area)}</dt>
              <dd className="font-semibold tabular-nums">{average}%</dd>
              <div aria-hidden className="col-span-2 h-2 overflow-hidden rounded-full bg-secondary">
                <div className="h-full rounded-full bg-primary" style={{ width: `${Math.min(100, average)}%` }} />
              </div>
            </div>
          ))}
        </dl>
      </section>

      <section className="mt-10 border-y border-border">
        <h3>
          <button
            type="button"
            onClick={() => setShowDetails(!showDetails)}
            aria-expanded={showDetails}
            className="flex min-h-14 w-full items-center justify-between gap-4 rounded-lg text-left text-lg font-bold outline-none hover:text-primary focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            {t('byQuestion')}
            <ChevronDown className={cn('size-5 text-muted-foreground', showDetails && 'rotate-180')} aria-hidden />
          </button>
        </h3>
        {showDetails && (
          <ol className="divide-y divide-border border-t border-border">
            {exercises.map((ex, i) => {
              const score = scores[i] ?? 0
              const Icon = score >= passingScore ? CircleCheck : CircleX
              return (
                <li key={ex.id} className="flex items-start gap-3 py-3 text-base">
                  <Icon
                    className={cn('mt-0.5 size-5 shrink-0', score >= passingScore ? 'text-success' : 'text-destructive')}
                    aria-hidden
                  />
                  <span className="min-w-0 flex-1">
                    {i + 1}. {exerciseText(ex, locale).question}
                  </span>
                  <span className="font-semibold tabular-nums">{score}%</span>
                </li>
              )
            })}
          </ol>
        )}
      </section>
    </div>
  )
}
