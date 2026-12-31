'use client'

import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { VoiceChat } from './voice-chat'
import { ImmersiveRoleplay } from './immersive-roleplay'
import { PronunciationPractice } from './pronunciation-practice'
import { useTranslations } from 'next-intl'
import { PageHeading } from '@/components/layout/page-heading'

interface VoicePageContentProps {
  user: {
    id: string
    displayName: string
    englishLevel: string
    personality: string
    correctionLevel: string
    tier: string
  }
}

export function VoicePageContent({ user }: VoicePageContentProps) {
  const t = useTranslations('voicePage')

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeading title={t('title')} />
      <Tabs defaultValue="voice_chat" className="gap-6">
        <TabsList>
          <TabsTrigger value="voice_chat">{t('chat')}</TabsTrigger>
          <TabsTrigger value="immersive">{t('roleplay')}</TabsTrigger>
          <TabsTrigger value="pronunciation">{t('pronunciation')}</TabsTrigger>
        </TabsList>
        <TabsContent value="voice_chat"><VoiceChat user={user} /></TabsContent>
        <TabsContent value="immersive"><ImmersiveRoleplay user={user} /></TabsContent>
        <TabsContent value="pronunciation"><PronunciationPractice user={user} /></TabsContent>
      </Tabs>
    </div>
  )
}
