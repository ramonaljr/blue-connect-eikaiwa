'use client'

import { useState, useEffect } from 'react'
import { useTranslations } from 'next-intl'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { ExerciseRenderer } from './exercise-renderer'
import { formatTime } from './exercises/exercise-parts'
import type { CourseExercise } from '@/lib/types/database'

interface TestPrepModeProps {
  courseName: string
  exercises: CourseExercise[]
  locale: string
}

export function TestPrepMode({ courseName, exercises, locale }: TestPrepModeProps) {
  const t = useTranslations('courseTest')
  const [currentIndex, setCurrentIndex] = useState(0)
  const [scores, setScores] = useState<number[]>([])
  const [startTime, setStartTime] = useState(() => Date.now())
  const [elapsed, setElapsed] = useState(0)
  const finished = currentIndex >= exercises.length

  useEffect(() => {
    if (finished) return
    const timer = setInterval(() => setElapsed(Date.now() - startTime), 1000)
    return () => clearInterval(timer)
  }, [startTime, finished])

  const time = formatTime(Math.floor(elapsed / 1000))

  function handleRestart() {
    setCurrentIndex(0)
    setScores([])
    setElapsed(0)
    setStartTime(Date.now())
  }

  if (finished) {
    const avgScore = scores.length > 0
      ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
      : 0
    return (
      <div className="mx-auto max-w-3xl rounded-[2rem] bg-ink p-6 text-ink-foreground md:p-10">
        <p className="text-base text-ink-muted">{courseName}</p>
        <h1 className="mt-1 text-2xl font-bold md:text-3xl">{t('done')}</h1>
        <dl className="mt-8 flex flex-wrap gap-x-12 gap-y-6">
          {[
            [t('average'), `${avgScore}%`],
            [t('questions'), exercises.length],
            [t('time'), time],
          ].map(([label, value]) => (
            <div key={label} className="flex flex-col-reverse">
              <dt className="text-base text-ink-muted">{label}</dt>
              <dd className="text-4xl font-bold tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
        <Button size="xl" className="mt-8 bg-ink-foreground text-ink hover:bg-ink-foreground/90" onClick={handleRestart}>
          {t('again')}
        </Button>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-bold tracking-tight md:text-3xl">{courseName}</h1>
      <div className="mt-2 flex flex-wrap items-baseline justify-between gap-x-6 text-base text-muted-foreground tabular-nums">
        <p>
          {t('testMode')} ・ {t('question', { current: currentIndex + 1, total: exercises.length })}
        </p>
        <p role="timer" aria-label={`${t('elapsed')} ${time}`}>
          {time}
        </p>
      </div>
      <Progress value={(currentIndex / exercises.length) * 100} aria-hidden className="mt-3 mb-6 h-2" />
      <ExerciseRenderer
        key={exercises[currentIndex].id}
        exercise={exercises[currentIndex]}
        locale={locale}
        testMode={true}
        onComplete={(score) => {
          setScores([...scores, score])
          setCurrentIndex(currentIndex + 1)
        }}
      />
    </div>
  )
}
