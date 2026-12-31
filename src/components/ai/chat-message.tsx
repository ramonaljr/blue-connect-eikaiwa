'use client'

import { cn } from '@/lib/utils'
import type { AIMessage, AICorrection } from '@/lib/types/database'
import { Button } from '@/components/ui/button'
import { useTranslations } from 'next-intl'
import { Bookmark, Volume2 } from 'lucide-react'
import { InlineCorrection } from './inline-correction'

interface ChatMessageProps {
  message: AIMessage
  corrections?: AICorrection[]
  onSavePhrase?: (phrase: string) => void
}

function handleSpeak(text: string) {
  if (typeof window === 'undefined') return
  window.speechSynthesis.cancel()
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = 'en-US'
  utterance.rate = 0.9
  window.speechSynthesis.speak(utterance)
}

export function ChatMessage({ message, corrections, onSavePhrase }: ChatMessageProps) {
  const t = useTranslations('chatPage')
  const isUser = message.role === 'user'

  return (
    <div className={cn('flex flex-col gap-1', isUser ? 'items-end' : 'items-start')}>
      <div
        className={cn(
          'max-w-[85%] rounded-3xl px-5 py-3 text-base leading-relaxed',
          isUser ? 'rounded-br-md bg-primary text-primary-foreground' : 'rounded-bl-md bg-secondary'
        )}
      >
        {isUser && corrections && corrections.length > 0 ? (
          <UserMessageWithCorrections content={message.content} corrections={corrections} />
        ) : (
          <p className="whitespace-pre-wrap">{message.content}</p>
        )}
      </div>
      {!isUser && message.content && (
        <div className="flex">
          <Button variant="ghost" size="icon" aria-label={t('speak')} title={t('speak')} onClick={() => handleSpeak(message.content)}>
            <Volume2 className="size-5 text-muted-foreground" />
          </Button>
          {onSavePhrase && (
            <Button variant="ghost" size="icon" aria-label={t('save')} title={t('save')} onClick={() => onSavePhrase(message.content)}>
              <Bookmark className="size-5 text-muted-foreground" />
            </Button>
          )}
        </div>
      )}
    </div>
  )
}

function UserMessageWithCorrections({
  content,
  corrections,
}: {
  content: string
  corrections: AICorrection[]
}) {
  // Build segments: for each correction, find its original text in the content
  // and split around it to create interleaved text/correction segments
  type Segment = { type: 'text'; value: string } | { type: 'correction'; correction: AICorrection }
  const segments: Segment[] = []
  let remaining = content

  for (const correction of corrections) {
    const idx = remaining.indexOf(correction.original)
    if (idx === -1) continue

    if (idx > 0) {
      segments.push({ type: 'text', value: remaining.slice(0, idx) })
    }
    segments.push({ type: 'correction', correction })
    remaining = remaining.slice(idx + correction.original.length)
  }

  if (remaining) {
    segments.push({ type: 'text', value: remaining })
  }

  // If no corrections matched, just render the content as-is
  if (segments.length === 0) {
    return <p className="whitespace-pre-wrap">{content}</p>
  }

  return (
    <p className="whitespace-pre-wrap">
      {segments.map((seg, i) =>
        seg.type === 'text' ? (
          <span key={i}>{seg.value}</span>
        ) : (
          <InlineCorrection key={i} correction={seg.correction} />
        )
      )}
    </p>
  )
}
