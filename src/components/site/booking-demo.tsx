'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { cn } from '@/lib/utils'

const slots = [
  { day: 'thu', times: ['19:30', '20:30', '21:00'] },
  { day: 'sat', times: ['9:00', '10:30', '14:00'] },
  { day: 'sun', times: ['10:00', '16:30'] },
] as const

const chip =
  'h-12 rounded-full border px-5 font-semibold tabular-nums outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50'
const on = 'border-primary bg-primary text-primary-foreground'
const off = 'border-input bg-card hover:border-primary hover:bg-accent'

export function BookingDemo() {
  const t = useTranslations('tutorsPage.book')
  const [slot, setSlot] = useState<{ day: (typeof slots)[number]['day']; time: string }>({ day: 'thu', time: '20:30' })
  const [length, setLength] = useState<'min25' | 'min50'>('min25')

  return (
    <figure>
      <div className="overflow-hidden rounded-[20px] border-2 border-border bg-card lg:grid lg:grid-cols-[1.5fr_1fr]">
        <div className="p-6 md:p-10">
          <p className="font-semibold">{t('pick')}</p>
          <div className="mt-6 flex flex-col gap-6">
            {slots.map(({ day, times }) => (
              <div key={day} role="group" aria-label={t(`days.${day}`)} className="grid gap-3 sm:grid-cols-[6rem_1fr] sm:items-center">
                <p className="text-muted-foreground">{t(`days.${day}`)}</p>
                <div className="flex flex-wrap gap-2">
                  {times.map((time) => {
                    const active = slot.day === day && slot.time === time
                    return (
                      <button key={time} type="button" aria-pressed={active} onClick={() => setSlot({ day, time })} className={cn(chip, active ? on : off)}>
                        {time}
                      </button>
                    )
                  })}
                </div>
              </div>
            ))}
            <div role="group" aria-label={t('length')} className="grid gap-3 border-t border-border pt-6 sm:grid-cols-[6rem_1fr] sm:items-center">
              <p className="text-muted-foreground">{t('length')}</p>
              <div className="flex gap-2">
                {(['min25', 'min50'] as const).map((key) => (
                  <button key={key} type="button" aria-pressed={length === key} onClick={() => setLength(key)} className={cn(chip, length === key ? on : off)}>
                    {t(key)}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="flex flex-col justify-between gap-10 bg-ink p-6 text-ink-foreground md:p-10" aria-live="polite">
          <p className="font-medium text-ink-muted">{t('summary')}</p>
          <p className="text-4xl leading-tight font-bold tabular-nums md:text-5xl">
            <span className="block text-2xl md:text-3xl">{t(`days.${slot.day}`)}</span>
            {slot.time}
            <span className="mt-2 block text-2xl md:text-3xl">{t(length)}</span>
          </p>
          <p className="text-sm text-ink-muted">{t('note')}</p>
        </div>
      </div>
      <figcaption className="mt-3 text-sm text-muted-foreground">{t('label')}</figcaption>
    </figure>
  )
}
