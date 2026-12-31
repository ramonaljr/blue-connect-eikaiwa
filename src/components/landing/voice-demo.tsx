'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { ClipLoop } from './clip-loop'
import { cn } from '@/lib/utils'

type Sound = 'r' | 'l' | 'th'

const sounds: Record<Sound, { symbol: string; score: number }> = {
  r: { symbol: 'r', score: 58 },
  l: { symbol: 'l', score: 64 },
  th: { symbol: 'th', score: 71 },
}

// The sentence, split so the sounds with a tip can be chosen.
const words: (string | { before: string; text: string; after: string; sound: Sound })[] = [
  'I',
  { before: '', text: 'r', after: 'eally', sound: 'r' },
  { before: '', text: 'l', after: 'ike', sound: 'l' },
  { before: '', text: 'th', after: 'is', sound: 'th' },
  'place.',
]

export function VoiceDemo() {
  const t = useTranslations('landing.voice')
  const [active, setActive] = useState<Sound>('r')

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_21rem] lg:items-center lg:gap-16">
      <div>
      <div lang="en" className="flex flex-wrap items-baseline gap-x-[0.28em] text-[clamp(2.75rem,9.4vw,6rem)] leading-[1.3] font-bold tracking-tight">
        {words.map((word) =>
          typeof word === 'string' ? (
            <span key={word}>{word}</span>
          ) : (
            <button
              key={word.sound}
              type="button"
              aria-pressed={active === word.sound}
              onClick={() => setActive(word.sound)}
              className="rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              {word.before}
              <span
                className={cn(
                  'inline-block rounded-[0.12em] px-[0.06em] leading-[1.15] transition-colors',
                  active === word.sound ? 'bg-primary text-primary-foreground' : 'bg-accent text-primary'
                )}
              >
                {word.text}
              </span>
              {word.after}
            </button>
          )
        )}
      </div>

      <div className="mt-8 grid gap-x-8 gap-y-3 md:grid-cols-[auto_1fr] md:items-center" aria-live="polite">
        <p className="text-3xl font-semibold tabular-nums">
          <span lang="en">/{sounds[active].symbol}/</span>{' '}
          <span className="ml-3 text-base font-medium text-muted-foreground">{t('score')}</span> {sounds[active].score}
        </p>
        <p className="min-h-14 max-w-xl text-lg md:flex md:items-center">{t(`sounds.${active}.tip`)}</p>
      </div>
      <p className="mt-6 flex flex-wrap gap-x-4 text-sm text-muted-foreground">
        <span>{t('example')}</span>
        <span>{t('pick')}</span>
      </p>
      </div>
      <ClipLoop name="voice" label={t('clip')} className="aspect-[4/5] w-full max-w-sm rounded-[2rem] max-lg:order-first max-lg:aspect-square" />
    </div>
  )
}
