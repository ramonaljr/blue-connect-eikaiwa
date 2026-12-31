'use client'

import { useLocale, useTranslations } from 'next-intl'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import type { AICorrection } from '@/lib/types/database'

export function InlineCorrection({ correction }: { correction: AICorrection }) {
  const t = useTranslations('chatPage')
  const locale = useLocale()
  const type = `types.${correction.type}` as 'types.grammar'

  return (
    <Popover>
      <PopoverTrigger className="rounded underline decoration-current decoration-wavy decoration-2 underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-current">
        {correction.original}
      </PopoverTrigger>
      <PopoverContent className="w-80 gap-2 rounded-2xl p-4 text-base">
        <p className="text-sm text-muted-foreground">{t.has(type) ? t(type) : t('correction')}</p>
        <p className="text-muted-foreground line-through">{correction.original}</p>
        <p className="text-lg font-bold">{correction.corrected}</p>
        <p>{(locale === 'ja' && correction.explanation_ja) || correction.explanation}</p>
      </PopoverContent>
    </Popover>
  )
}
