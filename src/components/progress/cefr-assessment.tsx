'use client'

import { useState } from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { QuestionCard } from '@/components/ui/question-card'
import { buttonVariants } from '@/components/ui/button-variants'
import { Link } from '@/i18n/navigation'
import type { CEFRLevel } from '@/lib/types/database'

interface CEFRAssessmentProps {
  currentLevel: CEFRLevel
  onComplete: (newLevel: CEFRLevel) => void
}

const ASSESSMENT_QUESTIONS: Record<CEFRLevel, Array<{
  key: string
  question: string
  hasNote?: boolean
  localizedOptions?: boolean
  options?: string[]
  correct: number
}>> = {
  A1: [
    { key: 'a1_1', question: 'What is the past tense of "go"?', hasNote: true, options: ['goed', 'went', 'gone', 'going'], correct: 1 },
    { key: 'a1_2', question: '"I _____ a student." Choose the correct word.', hasNote: true, options: ['is', 'am', 'are', 'be'], correct: 1 },
    { key: 'a1_3', question: 'How do you say goodbye in English?', hasNote: true, options: ['Hello', 'Goodbye', 'Please', 'Sorry'], correct: 1 },
  ],
  A2: [
    { key: 'a2_1', question: '"She _____ to the store yesterday."', hasNote: true, options: ['go', 'goes', 'went', 'going'], correct: 2 },
    { key: 'a2_2', question: 'What is the opposite of "expensive"?', hasNote: true, options: ['cheap', 'big', 'fast', 'heavy'], correct: 0 },
    { key: 'a2_3', question: '"If it rains, I _____ stay home."', hasNote: true, options: ['will', 'would', 'could', 'should'], correct: 0 },
  ],
  B1: [
    { key: 'b1_1', question: '"Had I known, I _____ come earlier."', hasNote: true, options: ['will', 'would', 'would have', 'had'], correct: 2 },
    { key: 'b1_2', question: 'What does "inevitable" mean?', hasNote: true, localizedOptions: true, correct: 1 },
    { key: 'b1_3', question: '"The report _____ by the team last week."', hasNote: true, options: ['wrote', 'was wrote', 'was written', 'writing'], correct: 2 },
  ],
  B2: [
    { key: 'b2_1', question: 'Choose the most formal: "Could you _____ the document?"', hasNote: true, options: ['look at', 'review', 'check out', 'see'], correct: 1 },
    { key: 'b2_2', question: '"Notwithstanding the delays, ..." What does this mean?', hasNote: true, localizedOptions: true, correct: 1 },
    { key: 'b2_3', question: 'Which is correct? "Neither the CEO _____ the CFO..."', hasNote: true, options: ['or', 'and', 'nor', 'but'], correct: 2 },
  ],
  C1: [
    { key: 'c1_1', question: '"The committee reached a _____ decision."', hasNote: true, options: ['unique', 'unanimous', 'universal', 'ultimate'], correct: 1 },
    { key: 'c1_2', question: 'What is an "oxymoron"?', hasNote: true, localizedOptions: true, correct: 0 },
    { key: 'c1_3', question: '"She spoke with such _____ that everyone was convinced."', hasNote: true, options: ['eloquence', 'elegance', 'evidence', 'emergence'], correct: 0 },
  ],
  C2: [
    { key: 'c2_1', question: '"The politician\'s _____ remarks drew widespread criticism."', hasNote: true, options: ['incendiary', 'inflammatory', 'provocative', 'all of the above'], correct: 3 },
    { key: 'c2_2', question: 'Identify the syllepsis: "She lowered her standards and her neckline."', hasNote: true, localizedOptions: true, correct: 1 },
    { key: 'c2_3', question: '"Sesquipedalian" describes someone who...', hasNote: true, localizedOptions: true, correct: 0 },
  ],
}

export function CEFRAssessment({ currentLevel, onComplete }: CEFRAssessmentProps) {
  const t = useTranslations('assessmentPage')
  const tQuiz = useTranslations('cefrQuiz')
  const locale = useLocale()
  const levels: CEFRLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']
  const nextLevelIndex = Math.min(levels.indexOf(currentLevel) + 1, levels.length - 1)
  const targetLevel = levels[nextLevelIndex]
  const questions = ASSESSMENT_QUESTIONS[targetLevel]

  const [currentQ, setCurrentQ] = useState(0)
  const [correctCount, setCorrectCount] = useState(0)
  const [isComplete, setIsComplete] = useState(false)

  const handleAnswer = (optionIndex: number) => {
    const isCorrect = optionIndex === questions[currentQ].correct
    const newCorrect = isCorrect ? correctCount + 1 : correctCount

    if (currentQ < questions.length - 1) {
      setCorrectCount(newCorrect)
      setCurrentQ(currentQ + 1)
    } else {
      setCorrectCount(newCorrect)
      setIsComplete(true)
      const passed = newCorrect >= 2 // 2/3 to pass
      onComplete(passed ? targetLevel : currentLevel)
    }
  }

  if (isComplete) {
    const passed = correctCount >= 2
    return (
      <div role="status" className="rounded-[2rem] bg-ink p-6 text-ink-foreground md:p-10">
        <h2 className="text-2xl leading-snug font-bold md:text-4xl md:leading-snug">
          {passed ? t('passed', { level: targetLevel }) : t('failed', { level: currentLevel })}
        </h2>
        <p className="mt-3 text-lg text-ink-muted tabular-nums">{t('score', { count: correctCount, total: questions.length })}</p>
        <Link href="/dashboard/progress" className={buttonVariants({ size: 'xl', className: 'mt-8 bg-ink-foreground text-ink hover:bg-ink-foreground/90' })}>
          {t('progress')}
        </Link>
      </div>
    )
  }

  const currentQuestion = questions[currentQ]
  const options = currentQuestion.localizedOptions
    ? [
        tQuiz(`options.${currentQuestion.key}.0`),
        tQuiz(`options.${currentQuestion.key}.1`),
        tQuiz(`options.${currentQuestion.key}.2`),
        tQuiz(`options.${currentQuestion.key}.3`),
      ]
    : currentQuestion.options!

  return (
    <QuestionCard
      key={currentQ}
      position={t('position', { current: currentQ + 1, total: questions.length })}
      heading={t('target', { level: targetLevel })}
      question={currentQuestion.question}
      note={locale === 'ja' && currentQuestion.hasNote ? tQuiz(`notes.${currentQuestion.key}`) : undefined}
      options={options}
      onAnswer={handleAnswer}
    />
  )
}
