'use client'

import { useState } from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { QuestionCard } from '@/components/ui/question-card'
import type { CEFRLevel } from '@/lib/types/database'

interface PlacementQuizProps {
  onComplete: (level: CEFRLevel) => void
}

const QUESTIONS: Array<{
  key: string
  question: string
  options?: string[]
  localizedOptions?: boolean
  correct: number
  level: CEFRLevel
}> = [
  {
    key: 'q1',
    question: 'How do you greet someone in the morning?',
    options: ['Good morning', 'Good evening', 'Goodbye', 'Thank you'],
    correct: 0,
    level: 'A1',
  },
  {
    key: 'q2',
    question: 'Choose the correct sentence:',
    options: [
      "She don't like coffee.",
      "She doesn't like coffee.",
      'She not like coffee.',
      'She no like coffee.',
    ],
    correct: 1,
    level: 'A2',
  },
  {
    key: 'q3',
    question: 'What does "I\'ve been looking forward to it" mean?',
    localizedOptions: true,
    correct: 1,
    level: 'B1',
  },
  {
    key: 'q4',
    question: 'Complete: "Had I known about the delay, I _____ earlier."',
    options: [
      'would leave',
      'would have left',
      'will leave',
      'had left',
    ],
    correct: 1,
    level: 'B2',
  },
  {
    key: 'q5',
    question: 'Which word best replaces "ubiquitous" in: "Smartphones have become ubiquitous in modern society."',
    options: ['expensive', 'omnipresent', 'obsolete', 'dangerous'],
    correct: 1,
    level: 'C1',
  },
]

export function PlacementQuiz({ onComplete }: PlacementQuizProps) {
  const t = useTranslations('onboarding')
  const tQuiz = useTranslations('placementQuiz')
  const locale = useLocale()
  const [currentQ, setCurrentQ] = useState(0)
  const [answers, setAnswers] = useState<number[]>([])

  const handleAnswer = (optionIndex: number) => {
    const newAnswers = [...answers, optionIndex]
    setAnswers(newAnswers)

    if (currentQ < QUESTIONS.length - 1) {
      setCurrentQ(currentQ + 1)
    } else {
      const correct = newAnswers.filter((a, i) => a === QUESTIONS[i].correct).length
      const levels: CEFRLevel[] = ['A1', 'A1', 'A2', 'B1', 'B2', 'C1']
      onComplete(levels[correct])
    }
  }

  const q = QUESTIONS[currentQ]
  const options = q.localizedOptions
    ? [
        tQuiz(`options.${q.key}.0`),
        tQuiz(`options.${q.key}.1`),
        tQuiz(`options.${q.key}.2`),
        tQuiz(`options.${q.key}.3`),
      ]
    : q.options!

  return (
    <QuestionCard
      key={currentQ}
      position={t('position', { current: currentQ + 1, total: QUESTIONS.length })}
      question={q.question}
      note={locale === 'ja' ? tQuiz(`notes.${q.key}`) : undefined}
      options={options}
      onAnswer={handleAnswer}
    />
  )
}
