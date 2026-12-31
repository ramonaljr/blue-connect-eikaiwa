'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { toast } from 'sonner'
import { updateLearningPreferences } from '@/lib/actions/settings'
import type { User, AIPersonality, AICorrectionLevel } from '@/lib/types/database'
import { Button } from '@/components/ui/button'
import { ChoiceGroup } from '@/components/ui/choice-group'

const DAILY_GOALS = [5, 10, 15, 30, 60]
const TOPICS = ['casual', 'travel', 'business', 'academic', 'exam_prep', 'technology', 'culture', 'entertainment', 'daily_conversation', 'toeic', 'eiken'] as const
const PERSONALITIES = ['friendly', 'balanced', 'strict'] as const
const CORRECTION_LEVELS = ['gentle', 'moderate', 'thorough'] as const

interface LearningPreferencesFormProps {
  user: User
}

export function LearningPreferencesForm({ user }: LearningPreferencesFormProps) {
  const t = useTranslations('settingsPage')
  const [dailyGoal, setDailyGoal] = useState(String(user.daily_goal_minutes ?? 15))
  const [selectedTopics, setSelectedTopics] = useState<string[]>(user.preferred_topics ?? [])
  const [personality, setPersonality] = useState<AIPersonality>(user.ai_personality ?? 'friendly')
  const [correctionLevel, setCorrectionLevel] = useState<AICorrectionLevel>(user.ai_correction_level ?? 'moderate')
  const [loading, setLoading] = useState(false)

  function toggleTopic(topic: string) {
    setSelectedTopics((prev) =>
      prev.includes(topic) ? prev.filter((t) => t !== topic) : [...prev, topic]
    )
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)

    try {
      const result = await updateLearningPreferences({
        daily_goal_minutes: Number(dailyGoal),
        preferred_topics: selectedTopics,
        ai_personality: personality,
        ai_correction_level: correctionLevel,
      })

      if (result.error) {
        toast.error(t('failed'))
      } else {
        toast.success(t('saved'))
      }
    } catch {
      toast.error(t('failed'))
    } finally {
      setLoading(false)
    }
  }

  // Onboarding saves "daily_conversation", which means the same as "casual" here.
  const topics = TOPICS.filter((topic) => topic !== (selectedTopics.includes('daily_conversation') ? 'casual' : 'daily_conversation'))

  return (
    <form onSubmit={handleSubmit} className="space-y-10 rounded-[2rem] border border-border bg-card p-5 md:p-8">
      <ChoiceGroup
        legend={t('dailyGoal')}
        options={DAILY_GOALS.map((value) => ({ value: String(value), label: t('minutes', { count: value }) }))}
        selected={[dailyGoal]}
        onToggle={setDailyGoal}
      />
      <ChoiceGroup
        multiple
        legend={t('topicsLabel')}
        options={topics.map((value) => ({ value, label: t(`topics.${value}`) }))}
        selected={selectedTopics}
        onToggle={toggleTopic}
      />
      <ChoiceGroup
        legend={t('personality')}
        options={PERSONALITIES.map((value) => ({ value, label: t(`personalities.${value}`), note: t(`personalityNotes.${value}`) }))}
        selected={[personality]}
        onToggle={(value) => setPersonality(value as AIPersonality)}
      />
      <ChoiceGroup
        legend={t('correction')}
        options={CORRECTION_LEVELS.map((value) => ({ value, label: t(`corrections.${value}`), note: t(`correctionNotes.${value}`) }))}
        selected={[correctionLevel]}
        onToggle={(value) => setCorrectionLevel(value as AICorrectionLevel)}
      />
      <Button type="submit" size="xl" disabled={loading}>{t(loading ? 'saving' : 'save')}</Button>
    </form>
  )
}
