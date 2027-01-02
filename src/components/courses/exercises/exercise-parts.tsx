'use client'

import type { ReactNode } from 'react'
import { Check, CircleAlert, CircleCheck, CircleX, Timer, X } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { cn } from '@/lib/utils'
import type { CourseExercise } from '@/lib/types/database'

export function exerciseText(exercise: CourseExercise, locale: string) {
  const ja = locale === 'ja'
  return {
    question: (ja && exercise.question_ja) || exercise.question,
    explanation: (ja && exercise.explanation_ja) || exercise.explanation,
  }
}

export type Tone = 'good' | 'partial' | 'bad'

const TONES = {
  good: { icon: CircleCheck, panel: 'bg-success/10', mark: 'text-success' },
  partial: { icon: CircleAlert, panel: 'bg-accent', mark: 'text-primary' },
  bad: { icon: CircleX, panel: 'bg-destructive/10', mark: 'text-destructive' },
}

interface ExerciseCardProps {
  kind: string
  question?: string
  aside?: ReactNode
  children: ReactNode
}

export function ExerciseCard({ kind, question, aside, children }: ExerciseCardProps) {
  return (
    <section className="rounded-[2rem] border border-border bg-card p-5 md:p-9">
      <div className="flex min-h-11 flex-wrap items-center justify-between gap-x-4 gap-y-1 text-base text-muted-foreground">
        <p>{kind}</p>
        {aside && <div className="flex items-center gap-3">{aside}</div>}
      </div>
      {question && (
        <h3 className="mt-3 text-xl leading-snug font-bold md:text-2xl md:leading-snug">{question}</h3>
      )}
      <div className="mt-6 space-y-6">{children}</div>
    </section>
  )
}

export function formatTime(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
}

export function Countdown({ seconds }: { seconds: number }) {
  const t = useTranslations('exercises')
  return (
    <span
      role="timer"
      aria-label={`${t('timeLeft')} ${formatTime(seconds)}`}
      className={cn(
        'inline-flex h-9 items-center gap-1.5 rounded-full px-3 font-semibold tabular-nums',
        seconds <= 10 ? 'bg-live text-live-foreground' : 'bg-secondary text-foreground'
      )}
    >
      <Timer className="size-4" aria-hidden />
      {formatTime(seconds)}
    </span>
  )
}

export type OptionState = 'idle' | 'selected' | 'correct' | 'wrong' | 'removed'

const OPTION_STYLES: Record<OptionState, string> = {
  idle: 'border-input enabled:hover:border-primary enabled:hover:bg-accent',
  selected: 'border-primary bg-accent',
  correct: 'border-success bg-success/10',
  wrong: 'border-destructive bg-destructive/10',
  removed: 'border-border text-muted-foreground line-through',
}

export const optionClass = (state: OptionState) =>
  cn(
    'flex min-h-13 w-full items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left text-base font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
    OPTION_STYLES[state]
  )

interface OptionButtonProps {
  state: OptionState
  disabled?: boolean
  onClick: () => void
  children: ReactNode
}

export function OptionButton({ state, disabled, onClick, children }: OptionButtonProps) {
  const t = useTranslations('exercises')
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={state === 'selected'}
      className={optionClass(state)}
    >
      <span className="min-w-0 break-words">{children}</span>
      {state === 'correct' && <Check className="size-5 shrink-0 text-success" aria-label={t('correct')} />}
      {state === 'wrong' && <X className="size-5 shrink-0 text-destructive" aria-label={t('wrong')} />}
      {state === 'removed' && <span className="sr-only">{t('removed')}</span>}
    </button>
  )
}

interface FeedbackProps {
  show: boolean
  tone: Tone
  title: string
  answer?: { label: string; text: string }
  explanation?: string | null
}

// The status region stays mounted so screen readers announce the verdict.
export function Feedback({ show, tone, title, answer, explanation }: FeedbackProps) {
  const t = useTranslations('exercises')
  const { icon: Icon, panel, mark } = TONES[tone]
  return (
    <div role="status" className={cn(!show && 'sr-only')}>
      {show && (
        <div className={cn('space-y-4 rounded-3xl px-5 py-4 text-base', panel)}>
          <p className="flex items-center gap-2 text-lg font-bold">
            <Icon className={cn('size-6 shrink-0', mark)} aria-hidden />
            {title}
          </p>
          {answer && <Labelled label={answer.label}>{answer.text}</Labelled>}
          {explanation && <Labelled label={t('explanation')}>{explanation}</Labelled>}
        </div>
      )}
    </div>
  )
}

export function Labelled({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="text-base">
      <p className="text-[0.9375rem] text-muted-foreground">{label}</p>
      <div className="mt-0.5 max-w-prose leading-relaxed">{children}</div>
    </div>
  )
}

export function ErrorNote({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="rounded-2xl bg-destructive/10 px-4 py-3 text-base text-destructive">
      {children}
    </p>
  )
}
