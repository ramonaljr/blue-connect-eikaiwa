'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { useTranslations } from 'next-intl'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { NotepadText, X, Check } from 'lucide-react'
import { toast } from 'sonner'
import { saveLessonPrep } from '@/lib/actions/lesson-prep'

interface LessonPreparationProps {
  lessonId: string
  initialPrep?: {
    topics: string
    vocabulary: string[]
    goals: string[]
  } | null
}

export function LessonPreparation({ lessonId, initialPrep }: LessonPreparationProps) {
  const t = useTranslations('lessonRoom.preparation')
  const predefinedGoals = t.raw('predefinedGoals') as string[]

  const [topics, setTopics] = useState(initialPrep?.topics ?? '')
  const [vocabulary, setVocabulary] = useState<string[]>(initialPrep?.vocabulary ?? [])
  const [goals, setGoals] = useState<string[]>(initialPrep?.goals ?? [])
  const [vocabInput, setVocabInput] = useState('')
  const [customGoalInput, setCustomGoalInput] = useState('')
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle')
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const isInitialMount = useRef(true)

  const doSave = useCallback(async (currentTopics: string, currentVocab: string[], currentGoals: string[]) => {
    setSaveStatus('saving')
    const result = await saveLessonPrep({
      lessonId,
      topics: currentTopics,
      vocabulary: currentVocab,
      goals: currentGoals,
    })
    if (result.error) {
      toast.error(t('saveError'))
      setSaveStatus('idle')
    } else {
      setSaveStatus('saved')
      setTimeout(() => setSaveStatus('idle'), 2000)
    }
  }, [lessonId, t])

  // Auto-save with debounce
  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false
      return
    }

    if (debounceRef.current) {
      clearTimeout(debounceRef.current)
    }

    debounceRef.current = setTimeout(() => {
      doSave(topics, vocabulary, goals)
    }, 1000)

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current)
      }
    }
  }, [topics, vocabulary, goals, doSave])

  const addVocab = () => {
    const word = vocabInput.trim()
    if (word && !vocabulary.includes(word)) {
      setVocabulary((prev) => [...prev, word])
      setVocabInput('')
    }
  }

  const removeVocab = (word: string) => {
    setVocabulary((prev) => prev.filter((v) => v !== word))
  }

  const toggleGoal = (goal: string) => {
    setGoals((prev) =>
      prev.includes(goal) ? prev.filter((g) => g !== goal) : [...prev, goal]
    )
  }

  const addCustomGoal = () => {
    const goal = customGoalInput.trim()
    if (goal && !goals.includes(goal)) {
      setGoals((prev) => [...prev, goal])
      setCustomGoalInput('')
    }
  }

  return (
    <Card className="border-border bg-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-foreground">
          <NotepadText className="h-5 w-5" />
          {t('title')}
          {saveStatus === 'saving' && (
            <span className="ml-auto text-xs font-normal text-muted-foreground">
              {t('saving')}
            </span>
          )}
          {saveStatus === 'saved' && (
            <span className="ml-auto flex items-center gap-1 text-xs font-normal text-success">
              <Check className="h-3 w-3" />
              {t('saved')}
            </span>
          )}
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Topics */}
        <div className="space-y-2">
          <Label>{t('topicsLabel')}</Label>
          <Textarea
            value={topics}
            onChange={(e) => setTopics(e.target.value)}
            placeholder={t('topicsPlaceholder')}
            rows={3}
          />
        </div>

        {/* Vocabulary */}
        <div className="space-y-2">
          <Label>{t('vocabLabel')}</Label>
          <div className="flex gap-2">
            <Input
              value={vocabInput}
              onChange={(e) => setVocabInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  addVocab()
                }
              }}
              placeholder={t('vocabPlaceholder')}
              className="flex-1"
            />
            <Button type="button" variant="secondary" size="sm" onClick={addVocab}>
              {t('add')}
            </Button>
          </div>
          {vocabulary.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {vocabulary.map((word) => (
                <Badge key={word} variant="secondary" className="gap-1 pr-1">
                  {word}
                  <button
                    type="button"
                    onClick={() => removeVocab(word)}
                    className="ml-0.5 rounded-full p-0.5 hover:bg-muted-foreground/20"
                  >
                    <X className="h-3 w-3" />
                    <span className="sr-only">{t('remove')}</span>
                  </button>
                </Badge>
              ))}
            </div>
          )}
        </div>

        {/* Goals */}
        <div className="space-y-2">
          <Label>{t('goalsLabel')}</Label>
          <div className="space-y-2">
            {predefinedGoals.map((goal) => (
              <label key={goal} className="flex cursor-pointer items-center gap-2 text-foreground">
                <input
                  type="checkbox"
                  checked={goals.includes(goal)}
                  onChange={() => toggleGoal(goal)}
                  className="h-4 w-4 rounded border-input accent-primary"
                />
                <span className="text-sm">{goal}</span>
              </label>
            ))}
            {/* Show custom goals that aren't in predefined list */}
            {goals
              .filter((g) => !predefinedGoals.includes(g))
              .map((goal) => (
                <label key={goal} className="flex cursor-pointer items-center gap-2 text-foreground">
                  <input
                    type="checkbox"
                    checked
                    onChange={() => toggleGoal(goal)}
                    className="h-4 w-4 rounded border-input accent-primary"
                  />
                  <span className="text-sm">{goal}</span>
                </label>
              ))}
          </div>
          <div className="flex gap-2 pt-1">
            <Input
              value={customGoalInput}
              onChange={(e) => setCustomGoalInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  addCustomGoal()
                }
              }}
              placeholder={t('customGoalPlaceholder')}
              className="flex-1"
            />
            <Button type="button" variant="secondary" size="sm" onClick={addCustomGoal}>
              {t('add')}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
