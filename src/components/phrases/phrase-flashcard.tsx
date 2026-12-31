'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { Button } from '@/components/ui/button'
import type { Phrase } from './phrases-page-content'

export function PhraseFlashcard({ phrases }: { phrases: Phrase[] }) {
  const t = useTranslations('phrasesPage')
  const [index, setIndex] = useState(0)
  const [revealed, setRevealed] = useState(false)
  // Deleting from the list can leave the index past the end.
  const position = Math.min(index, phrases.length - 1)
  const current = phrases[position]

  function go(next: number) {
    setRevealed(false)
    setIndex((next + phrases.length) % phrases.length)
  }

  return (
    <div>
      <div className="flex min-h-80 flex-col rounded-[2rem] bg-ink p-6 text-ink-foreground md:p-10">
        <p className="text-base text-ink-muted tabular-nums">{t('position', { current: position + 1, total: phrases.length })}</p>
        <p lang="en" className="my-auto py-6 text-2xl leading-snug font-bold md:text-4xl md:leading-snug">{current.phrase}</p>
        <div aria-live="polite" className="min-h-14">
          {revealed ? (
            <>
              <p className="text-lg">{current.translation || t('noTranslation')}</p>
              {current.context && <p className="mt-1 text-base text-ink-muted">{current.context}</p>}
            </>
          ) : (
            <Button size="xl" onClick={() => setRevealed(true)} className="bg-ink-foreground text-ink hover:bg-ink-foreground/90">
              {t('reveal')}
            </Button>
          )}
        </div>
      </div>
      <div className="mt-4 flex items-center gap-2">
        <Button variant="outline" size="xl" onClick={() => go(position - 1)}>{t('prev')}</Button>
        <Button size="xl" onClick={() => go(position + 1)}>{t('next')}</Button>
        <Button variant="ghost" size="xl" className="ml-auto" onClick={() => go(0)}>{t('reset')}</Button>
      </div>
    </div>
  )
}
