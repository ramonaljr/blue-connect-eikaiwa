'use client'

import { useEffect, useState } from 'react'
import { useTranslations } from 'next-intl'
import { Play, Square, Volume2 } from 'lucide-react'
import { cn } from '@/lib/utils'

// Reads an English sentence aloud with the visitor's own browser voice.
export function SpeakButton({ text, look = 'small', className }: { text: string; look?: 'small' | 'play'; className?: string }) {
  const t = useTranslations('site.speak')
  const [speaking, setSpeaking] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => () => window.speechSynthesis?.cancel(), [])

  function toggle() {
    const voice = window.speechSynthesis
    if (!voice) {
      setFailed(true)
      return
    }
    voice.cancel()
    if (speaking) {
      setSpeaking(false)
      return
    }
    const line = new SpeechSynthesisUtterance(text)
    line.lang = 'en-US'
    line.rate = 0.92
    line.onend = () => setSpeaking(false)
    line.onerror = (event) => {
      setSpeaking(false)
      // "canceled" and "interrupted" only mean another sentence was started.
      if (event.error !== 'canceled' && event.error !== 'interrupted') setFailed(true)
    }
    setFailed(false)
    setSpeaking(true)
    voice.speak(line)
  }

  const Icon = speaking ? Square : look === 'play' ? Play : Volume2
  return (
    <span className={cn('relative inline-flex', className)}>
      <button
        type="button"
        onClick={toggle}
        aria-label={t(speaking ? 'stop' : 'play', { text })}
        className={cn(
          'flex items-center justify-center rounded-full outline-none transition-transform hover:scale-106 focus-visible:ring-3 focus-visible:ring-ring motion-reduce:transition-none',
          look === 'play' ? 'size-16 bg-white text-ink' : 'size-11 bg-secondary text-ink'
        )}
      >
        <Icon className={cn(look === 'play' ? 'size-6 fill-current' : 'size-4.5', look === 'play' && !speaking && 'ml-1')} aria-hidden="true" />
      </button>
      <span role="status" className={failed ? 'absolute right-0 bottom-full mb-2 w-44 rounded-lg bg-ink px-3 py-2 text-xs text-white' : 'sr-only'}>
        {failed && t('failed')}
      </span>
    </span>
  )
}
