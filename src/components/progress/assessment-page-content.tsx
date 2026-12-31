'use client'

import { useTranslations } from 'next-intl'
import { toast } from 'sonner'
import { PageHeading } from '@/components/layout/page-heading'
import { createClient } from '@/lib/supabase/client'
import type { CEFRLevel } from '@/lib/types/database'
import { CEFRAssessment } from './cefr-assessment'

export function AssessmentPageContent({ currentLevel, userId }: { currentLevel: CEFRLevel; userId: string }) {
  const t = useTranslations('assessmentPage')

  async function handleComplete(newLevel: CEFRLevel) {
    if (newLevel === currentLevel) return
    const { error } = await createClient().from('users').update({ english_level: newLevel }).eq('id', userId)
    if (error) toast.error(t('saveFailed'))
  }

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeading title={t('title')}>
        <p className="text-base text-muted-foreground">{t('current', { level: currentLevel })}</p>
      </PageHeading>
      <CEFRAssessment currentLevel={currentLevel} onComplete={handleComplete} />
    </div>
  )
}
