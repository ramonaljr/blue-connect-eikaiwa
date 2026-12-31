'use client'

import { useState } from 'react'
import { useFormatter, useTranslations } from 'next-intl'
import { cn } from '@/lib/utils'

const DAY = 24 * 60 * 60 * 1000
const SHADES = ['bg-muted', 'bg-primary/25', 'bg-primary/50', 'bg-primary/75', 'bg-primary']

function shade(xp: number) {
  if (xp === 0) return SHADES[0]
  return SHADES[xp < 30 ? 1 : xp < 80 ? 2 : xp < 150 ? 3 : 4]
}

// Columns are weeks starting on Monday; the last cell is today.
export function PracticeMap({ xpByDay, timeZone }: { xpByDay: Record<string, number>; timeZone: string }) {
  const t = useTranslations('progressPage')
  const format = useFormatter()
  const [now] = useState(() => Date.now())
  const key = new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' })

  const days = Array.from({ length: 90 }, (_, i) => {
    const date = new Date(now - (89 - i) * DAY)
    return { date, xp: xpByDay[key.format(date)] ?? 0 }
  })
  const practised = days.filter((day) => day.xp > 0).length
  const firstWeekday = (new Date(`${key.format(days[0].date)}T00:00:00Z`).getUTCDay() + 6) % 7

  return (
    <section>
      <h2 className="text-xl font-bold md:text-2xl">{practised > 0 ? t('mapTitle', { count: practised }) : t('mapEmpty')}</h2>
      <div aria-hidden="true" className="mt-5 grid max-w-2xl grid-flow-col grid-rows-7 gap-1 sm:gap-1.5">
        {Array.from({ length: firstWeekday }, (_, i) => <span key={`pad-${i}`} />)}
        {days.map(({ date, xp }) => (
          <span
            key={date.getTime()}
            suppressHydrationWarning
            title={t('mapDay', { date: format.dateTime(date, { timeZone, month: 'short', day: 'numeric' }), xp })}
            className={cn('aspect-square rounded-[0.3rem] sm:rounded-md', shade(xp))}
          />
        ))}
      </div>
      <p aria-hidden="true" className="mt-3 flex items-center gap-1.5 text-sm text-muted-foreground">
        {t('less')}
        {SHADES.map((color) => <span key={color} className={cn('size-3.5 rounded-sm', color)} />)}
        {t('more')}
      </p>
    </section>
  )
}
