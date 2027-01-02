'use client'

import { useState, useRef, useCallback, useEffect } from 'react'
import { Volume2 } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'
import { submitExerciseAttempt } from '@/lib/actions/exercises'
import type { CourseExercise } from '@/lib/types/database'
import {
  ErrorNote,
  ExerciseCard,
  Feedback,
  OptionButton,
  exerciseText,
  type OptionState,
} from './exercise-parts'

interface AudioExerciseProps {
  exercise: CourseExercise
  locale: string
  testMode?: boolean
  onComplete: (score: number) => void
}

type SubType = 'comprehension' | 'dictation'

interface WordDiff {
  word: string
  correct: boolean
}

function determineSubType(exercise: CourseExercise): SubType {
  const options = exercise.options as unknown[]
  // If options has string items, it's comprehension (multiple choice after listening)
  if (
    Array.isArray(options) &&
    options.length > 0 &&
    typeof options[0] === 'string'
  ) {
    return 'comprehension'
  }
  // If correct_answer is long text and no MC options, it's dictation
  return 'dictation'
}

function normalizeText(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^\w\s]/g, '')
    .split(/\s+/)
    .filter(Boolean)
}

function computeWordDiff(userText: string, correctText: string): { diffs: WordDiff[]; score: number } {
  const correctWords = normalizeText(correctText)
  const userWords = normalizeText(userText)

  const diffs: WordDiff[] = correctWords.map((word, i) => ({
    word,
    correct: userWords[i] === word,
  }))

  const correctCount = diffs.filter((d) => d.correct).length
  const score = correctWords.length > 0 ? Math.round((correctCount / correctWords.length) * 100) : 0

  return { diffs, score }
}

export function AudioExercise({ exercise, locale, testMode: _testMode, onComplete }: AudioExerciseProps) {
  const t = useTranslations('exercises')
  const subType = determineSubType(exercise)

  const [isPlaying, setIsPlaying] = useState(false)
  const [playCount, setPlayCount] = useState(0)
  const [submitted, setSubmitted] = useState(false)
  const [completed, setCompleted] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Comprehension state
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null)
  const [isCorrect, setIsCorrect] = useState(false)
  const [attemptCount, setAttemptCount] = useState(1)

  // Dictation state
  const [dictationText, setDictationText] = useState('')
  const [wordDiffs, setWordDiffs] = useState<WordDiff[]>([])
  const [dictationScore, setDictationScore] = useState(0)

  const audioRef = useRef<HTMLAudioElement | null>(null)
  const startTimeRef = useRef(0)

  useEffect(() => {
    startTimeRef.current = Date.now()
  }, [])

  const { question, explanation } = exerciseText(exercise, locale)
  const options = exercise.options as string[]

  const playAudio = useCallback(() => {
    setError(null)
    if (!exercise.audio_url) {
      setError(t('noAudio'))
      return
    }

    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current.currentTime = 0
    }

    const audio = new Audio(exercise.audio_url)
    audioRef.current = audio

    audio.onplay = () => setIsPlaying(true)
    audio.onended = () => {
      setIsPlaying(false)
      setPlayCount((prev) => prev + 1)
    }
    audio.onerror = () => {
      setIsPlaying(false)
      setError(t('audioFailed'))
    }

    audio.play().catch(() => {
      setIsPlaying(false)
      setError(t('audioFailed'))
    })
  }, [exercise.audio_url, t])

  const finalizeSubmission = useCallback(
    async (score: number) => {
      if (completed) return
      setCompleted(true)

      const timeSpent = Math.round((Date.now() - startTimeRef.current) / 1000)

      const result = await submitExerciseAttempt({
        exerciseId: exercise.id,
        score,
        timeSpentSeconds: timeSpent,
        hintsUsed: 0,
        attempts: attemptCount,
        answerData: {
          subType,
          selectedAnswer: subType === 'comprehension' ? selectedAnswer : dictationText,
          isCorrect: score > 0,
          playCount,
        },
      })

      if (result.error) {
        setError(t('saveFailed'))
      }

      onComplete(score)
    },
    [completed, exercise.id, attemptCount, subType, selectedAnswer, dictationText, playCount, onComplete, t]
  )

  function handleComprehensionSubmit() {
    const correct =
      selectedAnswer?.toLowerCase() === exercise.correct_answer.toLowerCase()
    setIsCorrect(correct)
    setSubmitted(true)

    if (correct) {
      const score = attemptCount === 1 ? 100 : 50
      void finalizeSubmission(score)
    } else if (attemptCount >= 2) {
      void finalizeSubmission(0)
    }
  }

  function handleComprehensionRetry() {
    setSelectedAnswer(null)
    setSubmitted(false)
    setIsCorrect(false)
    setAttemptCount((prev) => prev + 1)
  }

  function handleDictationSubmit() {
    const { diffs, score } = computeWordDiff(dictationText, exercise.correct_answer)
    setWordDiffs(diffs)
    setDictationScore(score)
    setSubmitted(true)

    void finalizeSubmission(score)
  }

  function optionState(option: string): OptionState {
    if (submitted && option.toLowerCase() === exercise.correct_answer.toLowerCase()) return 'correct'
    if (option !== selectedAnswer) return 'idle'
    return submitted ? 'wrong' : 'selected'
  }

  const comprehension = subType === 'comprehension'

  return (
    <ExerciseCard kind={t(`kinds.${subType}`)} question={question}>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <Button size="xl" variant="secondary" onClick={playAudio} disabled={isPlaying}>
          <Volume2 className="size-5" />
          {isPlaying ? t('playing') : playCount === 0 ? t('play') : t('playAgain')}
        </Button>
        <p className="text-base text-muted-foreground tabular-nums">
          {playCount === 0 ? t('listenFirst') : t('played', { count: playCount })}
        </p>
      </div>

      {comprehension && (
        <div className="grid gap-2.5">
          {options.map((option, i) => (
            <OptionButton
              key={i}
              state={optionState(option)}
              disabled={submitted}
              onClick={() => setSelectedAnswer(option)}
            >
              {option}
            </OptionButton>
          ))}
        </div>
      )}

      {!comprehension && !submitted && (
        <Textarea
          value={dictationText}
          onChange={(e) => setDictationText(e.target.value)}
          placeholder={t('dictationPlaceholder')}
          aria-label={t('yourAnswer')}
          rows={4}
          disabled={completed}
          className="min-h-28 resize-none rounded-2xl px-4 py-3 text-base md:text-base"
        />
      )}

      {!comprehension && submitted && (
        <div className="text-base">
          <p className="flex flex-wrap gap-x-1.5 gap-y-1 text-lg">
            {wordDiffs.map((diff, i) => (
              <span
                key={i}
                className={cn(
                  !diff.correct &&
                    'font-semibold text-destructive underline decoration-2 underline-offset-4'
                )}
              >
                {diff.word}
              </span>
            ))}
          </p>
          {dictationScore < 100 && <p className="mt-2 text-muted-foreground">{t('compared')}</p>}
        </div>
      )}

      <Feedback
        show={submitted}
        tone={
          comprehension
            ? isCorrect ? 'good' : 'bad'
            : dictationScore >= 80 ? 'good' : dictationScore >= 50 ? 'partial' : 'bad'
        }
        title={
          comprehension
            ? isCorrect ? t('correct') : t('wrong')
            : t('scored', { score: dictationScore })
        }
        answer={comprehension ? undefined : { label: t('correctAnswer'), text: exercise.correct_answer }}
        explanation={explanation}
      />
      {error && <ErrorNote>{error}</ErrorNote>}

      {comprehension && !submitted && !completed && (
        <Button size="xl" onClick={handleComprehensionSubmit} disabled={!selectedAnswer || playCount === 0}>
          {t('check')}
        </Button>
      )}
      {comprehension && submitted && !isCorrect && !completed && attemptCount < 2 && (
        <Button size="xl" onClick={handleComprehensionRetry}>
          {t('retry')}
        </Button>
      )}
      {!comprehension && !submitted && (
        <Button
          size="xl"
          onClick={handleDictationSubmit}
          disabled={!dictationText.trim() || playCount === 0 || completed}
        >
          {t('check')}
        </Button>
      )}
    </ExerciseCard>
  )
}
