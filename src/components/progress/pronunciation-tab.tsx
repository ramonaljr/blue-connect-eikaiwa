'use client'

import { useState, useEffect, useTransition } from 'react'
import { useTranslations } from 'next-intl'
import { EmptyState } from '@/components/layout/empty-state'
import { Progress } from '@/components/ui/progress'
import { getPronunciationHistory } from '@/lib/actions/pronunciation'

export function PronunciationTab({ userId }: { userId: string }) {
  const t = useTranslations('pronunciationTab')
  const [data, setData] = useState<{
    overallTrend: Array<{ date: string; score: number }>
    weakPhonemes: Array<{ phoneme: string; averageScore: number; practiceCount: number }>
    totalSessions: number
    averageScore: number
    bestScore: number
  } | null>(null)
  const [, startTransition] = useTransition()

  useEffect(() => {
    startTransition(async () => {
      const result = await getPronunciationHistory()
      if ('data' in result) setData(result.data)
    })
  }, [userId])

  if (!data) return <p className="text-base text-muted-foreground">{t('loading')}</p>
  if (data.totalSessions === 0) {
    return <EmptyState title={t('empty')} body={t('emptyBody')} action={{ href: '/dashboard/ai-voice', label: t('practice') }} />
  }

  const facts = [
    { label: t('average'), value: data.averageScore },
    { label: t('best'), value: data.bestScore },
    { label: t('sessions'), value: data.totalSessions },
  ]

  return (
    <section className="max-w-2xl text-base">
      <h2 className="text-xl font-bold md:text-2xl">{t('title')}</h2>
      <dl className="mt-4 flex gap-10">
        {facts.map(({ label, value }) => (
          <div key={label}>
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="text-3xl font-bold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>

      {data.weakPhonemes.length > 0 && (
        <>
          <h3 className="mt-8 text-lg font-bold">{t('weak')}</h3>
          <ul className="mt-3 space-y-4">
            {data.weakPhonemes.slice(0, 5).map((p) => (
              <li key={p.phoneme}>
                <div className="mb-1.5 flex items-baseline gap-3">
                  <span className="text-lg font-bold">{p.phoneme}</span>
                  <span className="text-sm text-muted-foreground">{t('times', { count: p.practiceCount })}</span>
                  <span className="ml-auto font-bold tabular-nums">{p.averageScore}%</span>
                </div>
                <Progress value={p.averageScore} />
              </li>
            ))}
          </ul>
        </>
      )}

      {data.overallTrend.length > 1 && (
        <>
          <h3 className="mt-8 text-lg font-bold">{t('trend')}</h3>
          <div className="mt-3 flex h-32 items-end gap-1">
            {data.overallTrend.slice(-30).map((d, i) => (
              <div key={i} className="flex-1 rounded-t bg-primary" style={{ height: `${d.score}%` }} title={`${d.date}: ${d.score}%`} />
            ))}
          </div>
        </>
      )}
    </section>
  )
}
