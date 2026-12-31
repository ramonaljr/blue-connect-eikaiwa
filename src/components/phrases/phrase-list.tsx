'use client'

import { useTransition } from 'react'
import { useTranslations } from 'next-intl'
import { Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { deleteSavedPhrase } from '@/lib/actions/phrases'
import type { Phrase } from './phrases-page-content'

export function PhraseList({ phrases, onDelete }: { phrases: Phrase[]; onDelete: (id: string) => void }) {
  const t = useTranslations('phrasesPage')
  const [isPending, startTransition] = useTransition()

  function handleDelete(id: string) {
    startTransition(async () => {
      const result = await deleteSavedPhrase(id)
      if ('error' in result) {
        toast.error(t('failed'))
      } else {
        toast.success(t('deleted'))
        onDelete(id)
      }
    })
  }

  return (
    <ul className="divide-y divide-border border-y border-border">
      {phrases.map((p) => (
        <li key={p.id} className="flex items-start gap-4 py-4">
          <div className="min-w-0 flex-1 text-base">
            <p lang="en" className="font-semibold">{p.phrase}</p>
            {p.translation && <p>{p.translation}</p>}
            {p.context && <p className="text-sm text-muted-foreground">{p.context}</p>}
          </div>
          <Button variant="ghost" size="icon-lg" onClick={() => handleDelete(p.id)} disabled={isPending} aria-label={t('delete', { phrase: p.phrase })}>
            <Trash2 className="size-5 text-muted-foreground" />
          </Button>
        </li>
      ))}
    </ul>
  )
}
