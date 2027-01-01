'use client'

import { useSyncExternalStore } from 'react'
import { useLocale, useTranslations } from 'next-intl'

function subscribe(update: () => void) {
  const timer = setInterval(update, 1000)
  return () => clearInterval(timer)
}
const minute = () => Math.floor(Date.now() / 60_000)

// The clock is empty in the server's HTML, because that page may be cached.
export function SiteClock() {
  const locale = useLocale()
  const t = useTranslations('site.nav')
  const now = useSyncExternalStore(subscribe, minute, () => 0)
  const date = new Date(now * 60_000)
  const zone = { timeZone: 'Asia/Tokyo' }

  return (
    <div className="hidden w-30 flex-col gap-1 xl:flex">
      {now > 0 && (
        <>
          <time dateTime={date.toISOString()} className="text-xl leading-none tabular-nums">
            {date.toLocaleTimeString(locale === 'ja' ? 'ja-JP' : 'en-US', { ...zone, hour: 'numeric', minute: '2-digit' })}
          </time>
          <span className="text-[0.6875rem] leading-none text-muted-foreground">
            {t('clock')} · {date.toLocaleDateString(locale === 'ja' ? 'ja-JP' : 'en-US', { ...zone, weekday: 'short', month: 'short', day: 'numeric' })}
          </span>
        </>
      )}
    </div>
  )
}
