'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const answer = ['I', 'missed', 'the', 'train,', 'so', "I'll", 'be', 'late.']
// Fixed order, so the server and the browser draw the same thing.
const shuffled = [3, 5, 0, 7, 1, 4, 6, 2]

const tile =
  'min-h-12 rounded-2xl border-2 px-4 text-lg font-semibold outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 md:min-h-14 md:px-5 md:text-xl'

export function WordOrderDemo() {
  const t = useTranslations('coursesPage.try')
  const [picked, setPicked] = useState<number[]>([])
  const done = picked.length === answer.length
  const correct = done && picked.every((word, i) => word === i)

  return (
    <figure className="rounded-[2rem] border border-border bg-card p-5 md:p-10">
      <p lang="ja" className="text-xl font-semibold md:text-2xl">{t('prompt')}</p>

      <div
        role="group"
        aria-label={t('answer')}
        className={cn(
          'mt-6 flex min-h-32 flex-wrap content-start gap-2 rounded-3xl p-3 transition-colors md:min-h-24',
          correct ? 'bg-primary' : 'bg-accent'
        )}
      >
        {picked.map((word) => (
          <button
            key={word}
            type="button"
            lang="en"
            onClick={() => setPicked(picked.filter((w) => w !== word))}
            className={cn(tile, correct ? 'border-transparent bg-transparent text-primary-foreground' : 'border-primary bg-card')}
          >
            {answer[word]}
          </button>
        ))}
      </div>

      <div role="group" aria-label={t('words')} className="mt-5 flex min-h-14 flex-wrap gap-2">
        {shuffled.map((word) => {
          const used = picked.includes(word)
          return (
            <button
              key={word}
              type="button"
              lang="en"
              disabled={used}
              onClick={() => setPicked([...picked, word])}
              className={cn(tile, 'border-input bg-card enabled:hover:border-primary enabled:hover:bg-accent disabled:border-dashed disabled:text-transparent')}
            >
              {answer[word]}
            </button>
          )
        })}
      </div>

      <div className="mt-5 flex min-h-11 flex-wrap items-center justify-between gap-3">
        <p aria-live="polite" className="text-lg font-semibold">{done && t(correct ? 'correct' : 'wrong')}</p>
        {picked.length > 0 && (
          <Button variant="ghost" size="lg" onClick={() => setPicked([])}>
            <RotateCcw aria-hidden="true" />
            {t('reset')}
          </Button>
        )}
      </div>
      <figcaption className="text-sm text-muted-foreground">{t('label')}</figcaption>
    </figure>
  )
}
