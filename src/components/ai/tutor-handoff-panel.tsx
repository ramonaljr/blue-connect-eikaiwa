'use client'

import { useState, useEffect, useTransition } from 'react'
import { analyzeConversationWeaknesses } from '@/lib/actions/ai-handoff'
import { useTranslations } from 'next-intl'
import { buttonVariants } from '@/components/ui/button-variants'
import { Link } from '@/i18n/navigation'

interface TutorHandoffPanelProps {
  conversationId: string | null
  correctionCount: number
}

export function TutorHandoffPanel({ conversationId, correctionCount }: TutorHandoffPanelProps) {
  const t = useTranslations('chatPage')
  const [analysis, setAnalysis] = useState<{
    primaryWeakness: string
    categories: Record<string, number>
    suggestedTopics: string
  } | null>(null)
  const [, startTransition] = useTransition()

  useEffect(() => {
    if (!conversationId || correctionCount === 0) return
    startTransition(async () => {
      const result = await analyzeConversationWeaknesses(conversationId)
      if ('data' in result) setAnalysis(result.data)
    })
  }, [conversationId, correctionCount])

  if (!analysis || correctionCount < 2) return null

  return (
    <aside className="mb-1 flex flex-wrap items-center gap-x-6 gap-y-3 rounded-2xl bg-accent px-5 py-4 text-accent-foreground">
      <div className="flex-1">
        <p className="font-bold">{t('handoffTitle', { count: correctionCount })}</p>
        <p className="text-muted-foreground">
          {Object.entries(analysis.categories).map(([type, count]) => {
            const key = `types.${type}` as 'types.grammar'
            return <span key={type} className="mr-4">{t.has(key) ? t(key) : type} {count}</span>
          })}
        </p>
      </div>
      <div className="flex gap-2">
        <Link href="/dashboard/courses" className={buttonVariants({ variant: 'ghost', size: 'lg' })}>{t('seeCourses')}</Link>
        <Link href="/dashboard/tutors" className={buttonVariants({ size: 'lg' })}>{t('findTutor')}</Link>
      </div>
    </aside>
  )
}
