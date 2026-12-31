'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { EmptyState } from '@/components/layout/empty-state'
import { PageHeading } from '@/components/layout/page-heading'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { PhraseFlashcard } from './phrase-flashcard'
import { PhraseList } from './phrase-list'

export interface Phrase {
  id: string
  phrase: string
  translation: string
  context: string
  created_at: string
}

export function PhrasesPageContent({ phrases: initialPhrases }: { phrases: Phrase[] }) {
  const t = useTranslations('phrasesPage')
  const [phrases, setPhrases] = useState(initialPhrases)

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeading title={t('title')} />
      {phrases.length === 0 ? (
        <EmptyState title={t('empty')} body={t('emptyBody')} action={{ href: '/dashboard/ai-chat', label: t('talk') }} />
      ) : (
        <Tabs defaultValue="cards" className="gap-6">
          <TabsList>
            <TabsTrigger value="cards">{t('cards')}</TabsTrigger>
            <TabsTrigger value="list">{t('list')}</TabsTrigger>
          </TabsList>
          <TabsContent value="cards"><PhraseFlashcard phrases={phrases} /></TabsContent>
          <TabsContent value="list">
            <PhraseList phrases={phrases} onDelete={(id) => setPhrases((prev) => prev.filter((p) => p.id !== id))} />
          </TabsContent>
        </Tabs>
      )}
    </div>
  )
}
