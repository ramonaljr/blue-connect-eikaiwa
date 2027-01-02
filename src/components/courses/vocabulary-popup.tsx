'use client'

import { useId, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { Button } from '@/components/ui/button'
import { savePhrase } from '@/lib/actions/phrases'
import { cn } from '@/lib/utils'

interface VocabularyPopupProps {
  item: {
    word: string
    reading?: string
    meaning: string
    meaning_ja?: string
    example?: string
  }
  locale: string
}

export function VocabularyPopup({ item, locale }: VocabularyPopupProps) {
  const t = useTranslations('unitPage')
  const detailsId = useId()
  const [expanded, setExpanded] = useState(false)
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved' | 'failed'>('idle')

  const meaning = locale === 'ja' ? item.meaning_ja || item.meaning : item.meaning

  async function handleSave() {
    setStatus('saving')
    const result = await savePhrase({
      phrase: item.word,
      translation: meaning,
      context: item.example ?? '',
    })
    setStatus('success' in result ? 'saved' : 'failed')
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setExpanded(!expanded)}
        aria-expanded={expanded}
        aria-controls={detailsId}
        className="flex min-h-14 w-full items-center justify-between gap-4 rounded-lg py-3 text-left text-base outline-none hover:text-primary focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <span>
          <span className="mr-3 font-semibold">{item.word}</span>
          <span className="text-muted-foreground">{meaning}</span>
        </span>
        <ChevronDown className={cn('size-5 shrink-0 text-muted-foreground', expanded && 'rotate-180')} aria-hidden />
      </button>
      <div id={detailsId} hidden={!expanded} className="space-y-3 pb-5 text-base">
        {item.reading && (
          <p>
            <span className="mr-2 text-muted-foreground">{t('reading')}</span>
            {item.reading}
          </p>
        )}
        {item.example && <p className="max-w-prose">{item.example}</p>}
        <Button
          variant="outline"
          size="lg"
          className="text-base"
          onClick={handleSave}
          disabled={status === 'saving' || status === 'saved'}
        >
          {t(status === 'saving' ? 'saving' : status === 'saved' ? 'saved' : 'savePhrase')}
        </Button>
        {status === 'failed' && (
          <p role="alert" className="text-destructive">
            {t('saveFailed')}
          </p>
        )}
      </div>
    </>
  )
}
