'use client'

import { useFormatter, useTranslations } from 'next-intl'
import { BookOpen, MessageCircle, Mic, Video } from 'lucide-react'
import { EmptyState } from '@/components/layout/empty-state'
import { Link } from '@/i18n/navigation'
import type { PracticeEntry, ProgressData } from '@/lib/progress-data'
import type { CEFRLevel } from '@/lib/types/database'
import { PracticeMap } from './practice-map'

const icons: Record<PracticeEntry['type'], typeof Mic> = { chat: MessageCircle, voice: Mic, exercise: BookOpen, lesson: Video }

export interface ProgressUser {
  id: string
  xp: number
  streakDays: number
  longestStreak: number
  englishLevel: CEFRLevel
}

export function ProgressOverview({ user, data }: { user: ProgressUser; data: ProgressData }) {
  const t = useTranslations('progressPage')
  const format = useFormatter()

  const facts = [
    { label: t('streak'), value: t('days', { count: user.streakDays }) },
    { label: t('longest'), value: t('days', { count: user.longestStreak ?? 0 }) },
    { label: t('xp'), value: format.number(user.xp) },
    { label: t('level'), value: user.englishLevel },
  ]

  return (
    <div className="space-y-12 text-base">
      <div className="grid gap-10 lg:grid-cols-[1.6fr_1fr]">
        <PracticeMap xpByDay={data.xpByDay} timeZone={data.timeZone} />
        <div>
          <dl className="divide-y divide-border border-y border-border">
            {facts.map(({ label, value }) => (
              <div key={label} className="flex items-baseline justify-between py-3">
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="text-xl font-bold tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
          <Link href="/dashboard/assessment" className="mt-2 inline-block py-2 font-semibold text-primary underline-offset-4 hover:underline">
            {t('check')}
          </Link>
        </div>
      </div>

      <section>
        <h2 className="text-lg font-bold">{t('weekTitle')}</h2>
        <table className="mt-3 w-full max-w-2xl">
          <thead>
            <tr className="border-b border-border text-sm text-muted-foreground">
              <td />
              <th scope="col" className="py-2 text-right font-medium">{t('thisWeek')}</th>
              <th scope="col" className="py-2 text-right font-medium">{t('lastWeek')}</th>
            </tr>
          </thead>
          <tbody>
            {(['days', 'ai', 'exercises', 'lessons'] as const).map((row) => (
              <tr key={row} className="border-b border-border">
                <th scope="row" className="py-3 text-left font-medium">{t(`rows.${row}`)}</th>
                <td className="py-3 text-right text-xl font-bold tabular-nums">{data.thisWeek[row]}</td>
                <td className="py-3 text-right text-muted-foreground tabular-nums">{data.lastWeek[row]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-bold">{t('recent')}</h2>
        {data.recent.length === 0 ? (
          <EmptyState title={t('recentEmpty')} body={t('recentEmptyBody')} action={{ href: '/dashboard/ai-chat', label: t('talk') }} />
        ) : (
          <ul className="max-w-2xl divide-y divide-border border-y border-border">
            {data.recent.map((entry) => {
              const Icon = icons[entry.type]
              return (
                <li key={entry.id} className="flex items-center gap-4 py-3">
                  <Icon className="size-5 shrink-0 text-primary" aria-hidden="true" />
                  <span className="min-w-0 flex-1 truncate font-medium">
                    {t(`types.${entry.type}`)}
                    {entry.title && <span className="ml-3 font-normal text-muted-foreground">{entry.title}</span>}
                  </span>
                  {entry.score != null && <span className="tabular-nums">{t('score', { score: entry.score })}</span>}
                  <time dateTime={entry.at} className="text-sm text-muted-foreground">
                    {format.dateTime(new Date(entry.at), { timeZone: data.timeZone, month: 'short', day: 'numeric' })}
                  </time>
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </div>
  )
}
