'use client'

import { useState } from 'react'
import Image from 'next/image'
import { useTranslations } from 'next-intl'
import meeting from '@/assets/landing/meeting.jpg'
import smallTalk from '@/assets/landing/small-talk.jpg'
import travel from '@/assets/landing/travel.jpg'
import { cn } from '@/lib/utils'

const scenes = ['meeting', 'travel', 'smallTalk'] as const

// Each crop keeps the faces above the sentences that overlap the photo.
const photos = {
  meeting: { src: meeting, position: 'object-[50%_22%]' },
  travel: { src: travel, position: 'object-[60%_38%]' },
  smallTalk: { src: smallTalk, position: 'object-[50%_28%]' },
}

export function BridgeDemo() {
  const t = useTranslations('landing.bridge')
  const [scene, setScene] = useState<(typeof scenes)[number]>('meeting')

  return (
    <div>
      <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] bg-muted md:aspect-[2.3/1]">
        {scenes.map((key) => (
          <Image
            key={key}
            src={photos[key].src}
            alt={scene === key ? t(`scenes.${key}.photo`) : ''}
            fill
            sizes="(min-width: 1152px) 1112px, 100vw"
            placeholder="blur"
            loading="eager"
            fetchPriority={key === 'meeting' ? 'high' : 'low'}
            className={cn('object-cover transition-opacity duration-500 motion-reduce:transition-none', photos[key].position, scene !== key && 'opacity-0')}
          />
        ))}
      </div>
      <div className="relative -mt-12 grid items-center px-3 md:-mt-24 md:px-8 md:grid-cols-[1fr_9rem_1.1fr] lg:grid-cols-[1fr_12rem_1.1fr]">
        <figure className="flex min-h-36 flex-col justify-center rounded-[2rem] rounded-br-md border-2 border-border bg-card px-6 py-5 md:min-h-48 md:px-8">
          <figcaption className="text-sm font-medium text-muted-foreground">{t('think')}</figcaption>
          <blockquote lang="ja" className="mt-2 text-xl leading-snug font-semibold md:text-2xl lg:text-[1.75rem]">
            {t(`scenes.${scene}.think`)}
          </blockquote>
        </figure>

        {/* The line: across on wide screens, down on phones. */}
        <svg key={`${scene}-wide`} viewBox="0 0 192 90" preserveAspectRatio="none" fill="none" aria-hidden="true" className="bridge-reveal hidden h-24 w-full overflow-visible md:block">
          <path d="M-4 66C48 66 52 14 96 14s48 52 100 52" className="stroke-primary" strokeWidth="5" vectorEffect="non-scaling-stroke" />
        </svg>
        <svg key={`${scene}-tall`} viewBox="0 0 120 56" fill="none" aria-hidden="true" className="bridge-reveal-down mx-auto h-14 w-[7.5rem] md:hidden">
          <path d="M96 -2C96 30 24 26 24 58" className="stroke-primary" strokeWidth="5" />
        </svg>

        <figure className="flex min-h-36 flex-col justify-center rounded-[2rem] rounded-tl-md bg-primary px-6 py-5 text-primary-foreground md:min-h-48 md:rounded-tl-[2rem] md:rounded-bl-md md:px-8" aria-live="polite">
          <figcaption className="text-sm font-medium">{t('say')}</figcaption>
          <blockquote key={scene} lang="en" className="bridge-land mt-2 text-2xl leading-snug font-semibold md:text-3xl lg:text-4xl lg:leading-[1.15]">
            {t(`scenes.${scene}.say`)}
          </blockquote>
        </figure>
      </div>

      <div role="group" aria-label={t('pick')} className="mt-6 flex flex-wrap gap-2 md:justify-center">
        {scenes.map((key) => (
          <button
            key={key}
            type="button"
            aria-pressed={scene === key}
            onClick={() => setScene(key)}
            className={cn(
              'h-11 rounded-full border px-4 text-[0.9375rem] font-medium outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50',
              scene === key
                ? 'border-foreground bg-foreground text-background'
                : 'border-input bg-card text-foreground hover:bg-accent'
            )}
          >
            {t(`scenes.${key}.label`)}
          </button>
        ))}
      </div>
    </div>
  )
}
