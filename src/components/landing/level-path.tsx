'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { cn } from '@/lib/utils'

const levels = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const
const heights = [168, 150, 124, 92, 56, 22]
const left = (i: number) => ((i + 0.5) / levels.length) * 100

const path = heights
  .map((y, i) => {
    const x = left(i) * 6
    if (i === 0) return `M0 178C20 178 30 ${y} ${x} ${y}`
    const previous = left(i - 1) * 6
    const middle = (previous + x) / 2
    return `C${middle} ${heights[i - 1]} ${middle} ${y} ${x} ${y}`
  })
  .join('')

export function LevelPath() {
  const t = useTranslations('landing.levels')
  const [index, setIndex] = useState(2)
  const level = levels[index]

  return (
    <div>
      <div role="group" aria-label={t('group')} className="relative -mx-2 h-44 md:mx-0 md:h-64">
        <svg viewBox="0 0 600 190" preserveAspectRatio="none" fill="none" aria-hidden="true" className="absolute inset-0 size-full">
          <path d={path} className="stroke-border" strokeWidth="5" vectorEffect="non-scaling-stroke" />
        </svg>
        <svg
          viewBox="0 0 600 190"
          preserveAspectRatio="none"
          fill="none"
          aria-hidden="true"
          className="absolute inset-0 size-full transition-[clip-path] duration-500 ease-out motion-reduce:transition-none"
          style={{ clipPath: `inset(-10% ${100 - left(index)}% -10% 0)` }}
        >
          <path d={path} className="stroke-primary" strokeWidth="5" vectorEffect="non-scaling-stroke" />
        </svg>
        {levels.map((key, i) => (
          <button
            key={key}
            type="button"
            aria-pressed={i === index}
            onClick={() => setIndex(i)}
            style={{ left: `${left(i)}%`, top: `${(heights[i] / 190) * 100}%` }}
            className={cn(
              'absolute size-12 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] text-base font-bold outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 md:size-16 md:text-xl',
              i === index
                ? 'border-primary bg-primary text-primary-foreground'
                : i < index
                  ? 'border-primary bg-card text-primary'
                  : 'border-border bg-card text-muted-foreground hover:border-primary hover:text-primary'
            )}
          >
            {key}
          </button>
        ))}
      </div>

      <div className="mt-10 min-h-60 md:mt-14 md:min-h-52" aria-live="polite">
        <p className="text-lg font-medium text-muted-foreground">{t(`items.${level}.can`)}</p>
        <p lang="en" className="mt-3 max-w-4xl text-3xl leading-snug font-semibold text-balance md:text-5xl md:leading-tight">
          {t(`items.${level}.say`)}
        </p>
        <p className="mt-6">
          <span className="text-muted-foreground">{t('courseLabel')}</span>
          <span className="ml-3 font-semibold">{t(`items.${level}.course`)}</span>
        </p>
      </div>
    </div>
  )
}
