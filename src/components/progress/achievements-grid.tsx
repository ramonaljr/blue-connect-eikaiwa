'use client'

import { useState } from 'react'
import { useFormatter, useLocale, useTranslations } from 'next-intl'
import {
  Bookmark, BookOpen, Flame, MessageSquare, Mic, Star, TrendingUp, Trophy, Video, Volume2, Zap, type LucideIcon,
} from 'lucide-react'
import type { ProgressData } from '@/lib/progress-data'
import { cn } from '@/lib/utils'

const icons: Record<string, LucideIcon> = {
  flame: Flame, 'message-square': MessageSquare, mic: Mic, 'volume-2': Volume2, 'book-open': BookOpen, video: Video,
  star: Star, bookmark: Bookmark, zap: Zap, 'trending-up': TrendingUp, trophy: Trophy,
}

export function AchievementsGrid({ achievements }: { achievements: ProgressData['achievements'] }) {
  const t = useTranslations('progressPage')
  const locale = useLocale()
  const format = useFormatter()
  const [category, setCategory] = useState<string | null>(null)

  const categories = [...new Set(achievements.map((a) => a.category))]
  const visible = achievements.filter((a) => !category || a.category === category)

  return (
    <section>
      <h2 className="text-xl font-bold md:text-2xl">
        {t('achieved', { count: achievements.filter((a) => a.unlockedAt).length, total: achievements.length })}
      </h2>
      <div className="mt-5 flex flex-wrap gap-2">
        {[null, ...categories].map((value) => {
          const key = `categories.${value}` as 'categories.xp'
          return (
            <button
              key={value ?? 'all'}
              type="button"
              aria-pressed={category === value}
              onClick={() => setCategory(value)}
              className="h-10 rounded-full bg-secondary px-4 text-[0.9375rem] font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50 aria-pressed:bg-primary aria-pressed:text-primary-foreground"
            >
              {value === null ? t('allCategories') : t.has(key) ? t(key) : value}
            </button>
          )
        })}
      </div>
      <ul className="mt-6 grid gap-x-10 md:grid-cols-2">
        {visible.map((a) => {
          const Icon = icons[a.icon] ?? Trophy
          return (
            <li key={a.id} className="flex items-center gap-4 border-b border-border py-4">
              <span className={cn('flex size-12 shrink-0 items-center justify-center rounded-full', a.unlockedAt ? 'bg-primary text-primary-foreground' : 'border-2 border-dashed border-border text-muted-foreground')}>
                <Icon className="size-6" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-base font-bold">{locale === 'ja' ? a.title_ja : a.title}</span>
                <span className="block text-[0.9375rem] text-muted-foreground">{locale === 'ja' ? a.description_ja : a.description}</span>
                {a.unlockedAt && (
                  <span className="text-sm font-semibold text-primary">
                    {t('achievedOn', { date: format.dateTime(new Date(a.unlockedAt), { month: 'short', day: 'numeric' }) })}
                  </span>
                )}
              </span>
              <span className="text-sm text-muted-foreground tabular-nums">+{a.xp_reward} XP</span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
