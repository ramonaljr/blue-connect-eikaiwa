'use client'

import { useState, useRef, useCallback } from 'react'
import { Check, SendHorizontal } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import { submitExerciseAttempt } from '@/lib/actions/exercises'
import type { CourseExercise } from '@/lib/types/database'
import { ErrorNote, ExerciseCard, Feedback, exerciseText } from './exercise-parts'

interface ConversationExerciseProps {
  exercise: CourseExercise
  locale: string
  testMode?: boolean
  onComplete: (score: number) => void
}

interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}

interface ExerciseOptions {
  targetVocabulary?: string[]
  maxExchanges?: number
}

function parseOptions(exercise: CourseExercise): ExerciseOptions {
  const opts = exercise.options as unknown
  if (opts && typeof opts === 'object' && !Array.isArray(opts)) {
    const obj = opts as Record<string, unknown>
    return {
      targetVocabulary: Array.isArray(obj.targetVocabulary)
        ? (obj.targetVocabulary as string[])
        : [],
      maxExchanges: typeof obj.maxExchanges === 'number' ? obj.maxExchanges : 5,
    }
  }
  return { targetVocabulary: [], maxExchanges: 5 }
}

async function readSSEResponse(response: Response): Promise<string> {
  const reader = response.body?.getReader()
  if (!reader) return ''

  const decoder = new TextDecoder()
  let fullText = ''

  while (true) {
    const { done, value } = await reader.read()
    if (done) break

    const chunk = decoder.decode(value, { stream: true })
    const lines = chunk.split('\n')

    for (const line of lines) {
      if (line.startsWith('data: ')) {
        const data = line.slice(6)
        if (data === '[DONE]') continue
        try {
          const parsed = JSON.parse(data) as { text?: string; conversationId?: string }
          if (parsed.text) {
            fullText += parsed.text
          }
        } catch {
          // skip malformed JSON
        }
      }
    }
  }

  return fullText
}

function evaluateVocabularyUsage(
  messages: ChatMessage[],
  targetVocabulary: string[]
): { used: string[]; notUsed: string[]; score: number } {
  const userText = messages
    .filter((m) => m.role === 'user')
    .map((m) => m.content.toLowerCase())
    .join(' ')

  const used: string[] = []
  const notUsed: string[] = []

  for (const word of targetVocabulary) {
    if (userText.includes(word.toLowerCase())) {
      used.push(word)
    } else {
      notUsed.push(word)
    }
  }

  const score =
    targetVocabulary.length > 0
      ? Math.round((used.length / targetVocabulary.length) * 100)
      : 100

  return { used, notUsed, score }
}

export function ConversationExercise({
  exercise,
  locale,
  testMode: _testMode,
  onComplete,
}: ConversationExerciseProps) {
  const t = useTranslations('exercises')
  const { targetVocabulary = [], maxExchanges = 5 } = parseOptions(exercise)

  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [inputValue, setInputValue] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [exchangeCount, setExchangeCount] = useState(0)
  const [completed, setCompleted] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [evaluation, setEvaluation] = useState<{
    used: string[]
    notUsed: string[]
    score: number
  } | null>(null)

  const startTimeRef = useRef(Date.now())
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const { question } = exerciseText(exercise, locale)

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [])

  const finalizeSubmission = useCallback(
    async (score: number, finalMessages: ChatMessage[]) => {
      if (completed) return

      const timeSpent = Math.round((Date.now() - startTimeRef.current) / 1000)

      const result = await submitExerciseAttempt({
        exerciseId: exercise.id,
        score,
        timeSpentSeconds: timeSpent,
        hintsUsed: 0,
        attempts: 1,
        answerData: {
          messages: finalMessages,
          vocabularyUsed: targetVocabulary,
          exchangeCount,
        },
      })

      if (result.error) {
        setError(t('saveFailed'))
      }

      onComplete(score)
    },
    [completed, exercise.id, targetVocabulary, exchangeCount, onComplete, t]
  )

  const completeConversation = useCallback(
    (finalMessages: ChatMessage[]) => {
      setCompleted(true)
      const eval_ = evaluateVocabularyUsage(finalMessages, targetVocabulary)
      setEvaluation(eval_)

      void finalizeSubmission(eval_.score, finalMessages)
    },
    [targetVocabulary, finalizeSubmission]
  )

  async function handleSend() {
    if (!inputValue.trim() || isLoading || completed) return

    const userMessage: ChatMessage = { role: 'user', content: inputValue.trim() }
    const newMessages = [...messages, userMessage]
    setMessages(newMessages)
    setInputValue('')
    setIsLoading(true)
    setError(null)

    const newExchangeCount = exchangeCount + 1
    setExchangeCount(newExchangeCount)

    // Check if this was the last exchange
    if (newExchangeCount >= maxExchanges) {
      setIsLoading(false)
      completeConversation(newMessages)
      return
    }

    try {
      const apiMessages = newMessages.map((m) => ({
        role: m.role,
        content: m.content,
        timestamp: new Date().toISOString(),
      }))

      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: apiMessages,
          scenario: exercise.question,
        }),
      })

      if (!res.ok) {
        throw new Error(`API error: ${res.status}`)
      }

      const assistantContent = await readSSEResponse(res)

      const assistantMessage: ChatMessage = {
        role: 'assistant',
        content: assistantContent,
      }

      const updatedMessages = [...newMessages, assistantMessage]
      setMessages(updatedMessages)

      setTimeout(scrollToBottom, 100)
    } catch {
      setError(t('replyFailed'))
    } finally {
      setIsLoading(false)
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault()
      void handleSend()
    }
  }

  return (
    <ExerciseCard
      kind={t('kinds.conversation')}
      question={question}
      aside={<span className="tabular-nums">{t('turns', { count: exchangeCount, max: maxExchanges })}</span>}
    >
      {targetVocabulary.length > 0 && (
        <div>
          <p className="text-base text-muted-foreground">{t('targetWords')}</p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {targetVocabulary.map((word) => {
              const used = evaluation?.used.includes(word)
              return (
                <li
                  key={word}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-base font-medium',
                    used ? 'bg-success/10' : 'bg-secondary'
                  )}
                >
                  {word}
                  {used && <Check className="size-4 text-success" aria-label={t('used')} />}
                </li>
              )
            })}
          </ul>
        </div>
      )}

      <div role="log" className="max-h-96 min-h-32 space-y-4 overflow-y-auto">
        {messages.length === 0 && !isLoading && (
          <p className="py-8 text-center text-base text-muted-foreground">{t('start')}</p>
        )}
        {messages.map((msg, i) => (
          <div key={i} className={cn('flex', msg.role === 'user' ? 'justify-end' : 'justify-start')}>
            <p
              className={cn(
                'max-w-[85%] rounded-3xl px-5 py-3 text-base leading-relaxed whitespace-pre-wrap',
                msg.role === 'user'
                  ? 'rounded-br-md bg-primary text-primary-foreground'
                  : 'rounded-bl-md bg-secondary'
              )}
            >
              {msg.content}
            </p>
          </div>
        ))}
        {isLoading && <p className="text-base text-muted-foreground">{t('replying')}</p>}
        <div ref={messagesEndRef} />
      </div>

      {error && <ErrorNote>{error}</ErrorNote>}

      {!completed && (
        <div className="flex gap-2">
          <Input
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={t('messagePlaceholder')}
            aria-label={t('messagePlaceholder')}
            disabled={isLoading}
            className="h-12 rounded-2xl px-4 text-base md:text-base"
          />
          <Button
            size="icon-lg"
            className="size-12 rounded-full"
            onClick={() => void handleSend()}
            disabled={!inputValue.trim() || isLoading}
            aria-label={t('send')}
          >
            <SendHorizontal className="size-5" />
          </Button>
        </div>
      )}

      <Feedback
        show={completed && evaluation !== null}
        tone={!evaluation || evaluation.score < 50 ? 'bad' : evaluation.score >= 80 ? 'good' : 'partial'}
        title={
          evaluation && targetVocabulary.length > 0
            ? t('wordsUsed', { used: evaluation.used.length, total: targetVocabulary.length })
            : t('good')
        }
        answer={
          evaluation && evaluation.notUsed.length > 0
            ? { label: t('notUsed'), text: evaluation.notUsed.join(', ') }
            : undefined
        }
      />
    </ExerciseCard>
  )
}
