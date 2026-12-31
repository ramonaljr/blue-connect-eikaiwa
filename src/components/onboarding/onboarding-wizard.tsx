'use client'

import { useState, useTransition } from 'react'
import { useTranslations } from 'next-intl'
import { useRouter } from '@/i18n/navigation'
import { PlacementQuiz } from './placement-quiz'
import { GoalSetting } from './goal-setting'
import { completeOnboarding } from '@/lib/actions/onboarding'
import { toast } from 'sonner'
import type { CEFRLevel, AIPersonality } from '@/lib/types/database'

export function OnboardingWizard() {
  const t = useTranslations('onboarding')
  const [step, setStep] = useState<'quiz' | 'goals'>('quiz')
  const [englishLevel, setEnglishLevel] = useState<CEFRLevel>('A1')
  const [isPending, startTransition] = useTransition()
  const router = useRouter()

  const handleQuizComplete = (level: CEFRLevel) => {
    setEnglishLevel(level)
    setStep('goals')
  }

  const handleGoalsComplete = (data: {
    dailyGoalMinutes: number
    preferredTopics: string[]
    aiPersonality: AIPersonality
  }) => {
    startTransition(async () => {
      const result = await completeOnboarding({
        englishLevel,
        ...data,
      })
      if (result.error) {
        toast.error(t('failed'))
      } else {
        toast.success(t('done'))
        router.push('/dashboard/ai-chat')
      }
    })
  }

  return (
    <div className="mx-auto w-full max-w-2xl py-4 md:py-10">
      <h1 className="text-2xl font-bold tracking-tight md:text-4xl">{t('welcome')}</h1>
      <p className="mt-2 mb-8 text-base text-muted-foreground md:text-lg">{t(step === 'quiz' ? 'quizNote' : 'goalsNote')}</p>
      {step === 'quiz' ? <PlacementQuiz onComplete={handleQuizComplete} /> : <GoalSetting pending={isPending} onComplete={handleGoalsComplete} />}
    </div>
  )
}
