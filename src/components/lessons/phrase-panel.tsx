'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { toast } from 'sonner'
import { Copy, Check, MessageCircle, HelpCircle, ThumbsUp, HandMetal } from 'lucide-react'

const PHRASE_CATEGORIES = [
  { key: 'greetings', icon: MessageCircle },
  { key: 'asking_help', icon: HelpCircle },
  { key: 'confirmation', icon: ThumbsUp },
  { key: 'farewell', icon: HandMetal },
] as const

interface PhraseItem {
  en: string
  hint: string
}

export function PhrasePanel() {
  const t = useTranslations('lessonRoom.phrases')
  const [copiedId, setCopiedId] = useState<string | null>(null)

  async function copyPhrase(en: string, id: string) {
    await navigator.clipboard.writeText(en)
    setCopiedId(id)
    toast.success(t('copied'))
    setTimeout(() => setCopiedId(null), 2000)
  }

  return (
    <div className="h-full space-y-4 overflow-y-auto p-3">
      {PHRASE_CATEGORIES.map(({ key, icon: Icon }) => {
        const items = t.raw(`categories.${key}.items`) as PhraseItem[]
        return (
          <div key={key}>
            <h3 className="mb-2 flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
              <Icon className="h-3.5 w-3.5" />
              {t(`categories.${key}.label`)}
            </h3>
            <div className="space-y-1.5">
              {items.map((phrase, idx) => {
                const phraseId = `${key}-${idx}`
                return (
                  <button
                    key={phraseId}
                    type="button"
                    onClick={() => copyPhrase(phrase.en, phraseId)}
                    className="group w-full rounded-lg border border-border bg-card p-2.5 text-left transition-colors hover:bg-muted"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-foreground">{phrase.en}</p>
                        <p className="text-xs text-muted-foreground">
                          {phrase.hint}
                        </p>
                      </div>
                      <span className="mt-0.5 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100">
                        {copiedId === phraseId ? (
                          <Check className="h-3.5 w-3.5 text-success" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </span>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>
        )
      })}
    </div>
  )
}
