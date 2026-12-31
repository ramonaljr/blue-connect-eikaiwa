'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { Check, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'

type Reply = 'a' | 'b'

export function PracticeDemo() {
  const t = useTranslations('landing.practice')
  const [reply, setReply] = useState<Reply | null>(null)

  return (
    <div className="flex min-h-[32rem] flex-col rounded-[2rem] border border-border bg-card p-5 md:p-7">
      <div className="flex items-baseline justify-between gap-4 pb-5">
        <p className="font-semibold">{t('panelTitle')}</p>
        <p className="text-sm text-muted-foreground">{t('example')}</p>
      </div>

      <div className="flex flex-1 flex-col gap-4" aria-live="polite">
        <p lang="en" className="max-w-[85%] self-start rounded-3xl rounded-bl-md bg-muted px-5 py-3.5 text-lg">{t('ask')}</p>

        {reply === null ? (
          <div className="mt-auto">
            <p className="mb-3 font-medium">{t('choose')}</p>
            <div className="flex flex-col gap-2">
              {(['a', 'b'] as const).map((key) => (
                <button
                  key={key}
                  type="button"
                  lang="en"
                  onClick={() => setReply(key)}
                  className="min-h-14 rounded-2xl border border-input px-5 py-3 text-left text-lg outline-none transition-colors hover:border-primary hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  {t(key)}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <>
            <p lang="en" className="max-w-[85%] self-end rounded-3xl rounded-br-md bg-primary px-5 py-3.5 text-lg text-primary-foreground">{t(reply)}</p>
            <div className="rounded-2xl bg-accent px-5 py-4 text-accent-foreground">
              {reply === 'a' ? (
                <>
                  <p className="text-sm font-semibold">{t('fixLabel')}</p>
                  <p lang="en" className="mt-1 text-lg">
                    <del className="opacity-75">{t('fixBefore')}</del>{' '}
                    <ins className="ml-2 font-bold no-underline">{t('fixAfter')}</ins>
                  </p>
                  <p className="mt-1.5">{t('fixWhy')}</p>
                </>
              ) : (
                <>
                  <p className="flex items-center gap-2 font-semibold">
                    <Check className="size-4" aria-hidden="true" />
                    {t('okLabel')}
                  </p>
                  <p className="mt-1">{t('okWhy')}</p>
                </>
              )}
            </div>
            <p lang="en" className="max-w-[85%] self-start rounded-3xl rounded-bl-md bg-muted px-5 py-3.5 text-lg">{t('reply')}</p>
            <Button variant="ghost" size="lg" className="mt-auto -ml-2 self-start" onClick={() => setReply(reply === 'a' ? 'b' : 'a')}>
              <RotateCcw aria-hidden="true" />
              {t('again')}
            </Button>
          </>
        )}
      </div>
    </div>
  )
}
