'use client'

import { useEffect, useRef, useState } from 'react'
import { useTranslations } from 'next-intl'
import { Pause, Play } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ClipLoopProps {
  name: 'tutor' | 'voice'
  label: string
  className?: string
}

// A silent looping clip. It loads and plays only while on screen, and stays on
// its first frame for visitors who ask for less motion.
export function ClipLoop({ name, label, className }: ClipLoopProps) {
  const t = useTranslations('landing.clip')
  const video = useRef<HTMLVideoElement>(null)
  const stopped = useRef(false)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    const el = video.current
    if (!el) return
    stopped.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) el.pause()
        // Browsers can refuse to autoplay (low power mode); the first frame stays.
        else if (!stopped.current) el.play().catch(() => {})
      },
      { threshold: 0.25 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  function toggle() {
    const el = video.current
    if (!el) return
    stopped.current = !el.paused
    if (el.paused) el.play().catch(() => {})
    else el.pause()
  }

  return (
    <div className={cn('relative overflow-hidden', className)}>
      <video
        ref={video}
        src={`/media/${name}.mp4`}
        poster={`/media/${name}.jpg`}
        aria-label={label}
        muted
        loop
        playsInline
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        className="size-full object-cover"
      />
      <button
        type="button"
        onClick={toggle}
        aria-label={t(playing ? 'pause' : 'play')}
        className="absolute top-3 right-3 flex size-11 items-center justify-center rounded-full bg-ink/70 text-ink-foreground outline-none hover:bg-ink focus-visible:ring-3 focus-visible:ring-ring"
      >
        {playing ? <Pause className="size-4.5" aria-hidden="true" /> : <Play className="size-4.5" aria-hidden="true" />}
      </button>
    </div>
  )
}
