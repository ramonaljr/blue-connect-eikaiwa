'use client'

import { useRef, useEffect, useState } from 'react'
import { useTranslations } from 'next-intl'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { ChatMessage } from './chat-message'
import { TutorHandoffPanel } from './tutor-handoff-panel'
import { useAIChat } from '@/hooks/use-ai-chat'
import { savePhrase } from '@/lib/actions/phrases'
import { ArrowLeft, SendHorizontal } from 'lucide-react'
import { toast } from 'sonner'

interface ChatInterfaceProps {
  onBack?: () => void
  initialScenario?: { key: string | null; customTopic?: string } | null
  initialConversation?: { id: string; messages: Array<{ role: 'user' | 'assistant'; content: string; timestamp: string }>; scenario?: string } | null
}

export function ChatInterface({ onBack, initialScenario, initialConversation }: ChatInterfaceProps) {
  const t = useTranslations('chatPage')
  const {
    messages,
    corrections,
    isStreaming,
    error,
    conversationId,
    scenario,
    sendMessage,
    reset,
    startWithScenario,
    loadConversation,
  } = useAIChat()
  const [input, setInput] = useState('')
  const scrollRef = useRef<HTMLDivElement>(null)

  // Initialize with scenario prop
  useEffect(() => {
    if (initialScenario) {
      startWithScenario(initialScenario.key, initialScenario.customTopic)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialScenario])

  // Initialize with conversation prop
  useEffect(() => {
    if (initialConversation) {
      loadConversation(initialConversation)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialConversation])

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: 'smooth',
    })
  }, [messages])

  async function handleSend() {
    if (!input.trim() || isStreaming) return
    const message = input.trim()
    setInput('')
    await sendMessage(message)
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    // isComposing: Enter confirms a kanji conversion, it must not send.
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault()
      handleSend()
    }
  }

  function handleReset() {
    reset()
    if (onBack) {
      onBack()
    }
  }

  async function handleSavePhrase(phrase: string) {
    const result = await savePhrase({
      phrase,
      translation: '',
      context: scenario || 'AI Chat',
      conversationId: conversationId ?? undefined,
    })

    if (result.error) {
      toast.error(t('saveFailed'))
    } else {
      toast.success(t('saved'), {
        description: phrase.length > 50 ? phrase.slice(0, 50) + '...' : phrase,
      })
    }
  }

  const lastMessage = messages[messages.length - 1]
  const waiting = isStreaming && !(lastMessage?.role === 'assistant' && lastMessage.content)

  return (
    <div className="mx-auto flex h-full max-w-3xl flex-col">
      <div className="flex items-center gap-2 pb-3">
        <Button variant="ghost" size="icon-lg" onClick={handleReset} aria-label={t('back')}>
          <ArrowLeft className="size-5" />
        </Button>
        <h1 className="truncate text-xl font-bold">{scenario || t('freeTalk')}</h1>
      </div>

      <div ref={scrollRef} role="log" className="flex-1 space-y-5 overflow-y-auto py-4">
        {messages.length === 0 && <p className="pt-10 text-center text-lg text-muted-foreground">{t('empty')}</p>}
        {messages.map((message, i) =>
          message.role === 'assistant' && !message.content ? null : (
            <ChatMessage
              key={i}
              message={message}
              corrections={corrections.get(i)}
              onSavePhrase={message.role === 'assistant' ? handleSavePhrase : undefined}
            />
          )
        )}
        {waiting && <p className="text-muted-foreground">{t('thinking')}</p>}
        {error && <p role="alert" className="rounded-2xl bg-destructive/10 px-4 py-3 text-destructive">{t('error')}</p>}
      </div>

      {!isStreaming && messages.length > 4 && (
        <TutorHandoffPanel conversationId={conversationId} correctionCount={corrections.size} />
      )}

      <div className="flex items-end gap-2 pt-3">
        <Textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          aria-label={t('message')}
          placeholder={t('placeholder')}
          className="max-h-32 min-h-12 resize-none rounded-2xl px-4 py-3 text-base"
          rows={1}
        />
        <Button size="icon-lg" className="size-12 rounded-full" onClick={handleSend} disabled={isStreaming || !input.trim()} aria-label={t('send')}>
          <SendHorizontal className="size-5" />
        </Button>
      </div>
    </div>
  )
}
