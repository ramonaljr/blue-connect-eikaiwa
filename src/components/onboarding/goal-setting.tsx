'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { Button } from '@/components/ui/button'
import { ChoiceGroup } from '@/components/ui/choice-group'
import type { AIPersonality } from '@/lib/types/database'

interface GoalSettingProps {
  pending: boolean
  onComplete: (data: { dailyGoalMinutes: number; preferredTopics: string[]; aiPersonality: AIPersonality }) => void
}

const MINUTES = [5, 10, 15, 30]
const TOPICS = ['daily_conversation', 'business', 'travel', 'toeic', 'eiken', 'academic'] as const
const PERSONALITIES = ['friendly', 'balanced', 'strict'] as const

export function GoalSetting({ pending, onComplete }: GoalSettingProps) {
  const t = useTranslations('onboarding')
  const ts = useTranslations('settingsPage')
  const [step, setStep] = useState(0)
  const [minutes, setMinutes] = useState(10)
  const [topics, setTopics] = useState<string[]>([])
  const [personality, setPersonality] = useState<AIPersonality>('friendly')

  return (
    <div className="rounded-[2rem] border border-border bg-card p-5 md:p-9">
      {step === 0 && (
        <ChoiceGroup
          legend={t('minutesTitle')}
          options={MINUTES.map((value) => ({ value: String(value), label: t('minutes', { count: value }) }))}
          selected={[String(minutes)]}
          onToggle={(value) => setMinutes(Number(value))}
        />
      )}
      {step === 1 && (
        <ChoiceGroup
          multiple
          legend={t('topicsTitle')}
          note={t('topicsNote')}
          options={TOPICS.map((value) => ({ value, label: t(`topics.${value}`) }))}
          selected={topics}
          onToggle={(value) => setTopics((prev) => (prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]))}
        />
      )}
      {step === 2 && (
        <ChoiceGroup
          legend={t('personalityTitle')}
          options={PERSONALITIES.map((value) => ({ value, label: ts(`personalities.${value}`), note: ts(`personalityNotes.${value}`) }))}
          selected={[personality]}
          onToggle={(value) => setPersonality(value as AIPersonality)}
        />
      )}
      <div className="mt-8 flex justify-between">
        <Button variant="ghost" size="xl" onClick={() => setStep(step - 1)} className={step === 0 ? 'invisible' : undefined}>{t('back')}</Button>
        {step < 2 ? (
          <Button size="xl" disabled={step === 1 && topics.length === 0} onClick={() => setStep(step + 1)}>{t('next')}</Button>
        ) : (
          <Button size="xl" disabled={pending} onClick={() => onComplete({ dailyGoalMinutes: minutes, preferredTopics: topics, aiPersonality: personality })}>
            {t(pending ? 'saving' : 'finish')}
          </Button>
        )}
      </div>
    </div>
  )
}
