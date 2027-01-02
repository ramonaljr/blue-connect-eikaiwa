'use client'

import { useEffect, useRef, useState } from 'react'
import { motion, useScroll, useSpring, useTransform } from 'framer-motion'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { arrowClass } from './carousel'

const TOP = 120
// Page pixels scrolled for each pixel the row moves sideways.
const PACE = 1.7

interface PinnedRowProps {
  label: string
  previous: string
  next: string
  items: { key: string; node: React.ReactNode }[]
}

// On wide screens the row holds still while the page scroll moves it sideways.
// On phones, and for visitors who ask for less motion, it is a plain swipeable row.
export function PinnedRow({ label, previous, next, items }: PinnedRowProps) {
  const outer = useRef<HTMLDivElement>(null)
  const pin = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLUListElement>(null)
  const [size, setSize] = useState({ distance: 0, height: 0 })
  const pinned = size.distance > 0

  useEffect(() => {
    const wide = window.matchMedia('(min-width: 810px) and (prefers-reduced-motion: no-preference)')
    function measure() {
      if (!outer.current || !pin.current || !track.current) return
      const distance = wide.matches ? Math.max(0, track.current.scrollWidth - outer.current.clientWidth) : 0
      setSize({ distance, height: pin.current.offsetHeight })
    }
    measure()
    const observer = new ResizeObserver(measure)
    if (outer.current) observer.observe(outer.current)
    if (track.current) observer.observe(track.current)
    wide.addEventListener('change', measure)
    return () => {
      observer.disconnect()
      wide.removeEventListener('change', measure)
    }
  }, [])

  const { scrollYProgress } = useScroll({ target: outer, offset: [`start ${TOP}px`, `end ${TOP + size.height}px`] })
  const x = useSpring(useTransform(scrollYProgress, [0, 1], [0, -size.distance]), { stiffness: 220, damping: 36, mass: 0.5 })

  function step(direction: 1 | -1) {
    const card = track.current?.firstElementChild
    if (!card) return
    const width = card.clientWidth + 20
    if (pinned) window.scrollBy({ top: direction * width * PACE, behavior: 'smooth' })
    else track.current?.parentElement?.scrollBy({ left: direction * width, behavior: 'smooth' })
  }

  return (
    <div ref={outer} className="relative" style={pinned ? { height: size.height + size.distance * PACE } : undefined}>
      <div ref={pin} className="md:sticky" style={{ top: TOP }}>
        <div
          role="group"
          aria-label={label}
          tabIndex={pinned ? undefined : 0}
          className={cn('outline-none focus-visible:ring-3 focus-visible:ring-ring', !pinned && 'site-rail -mx-5 snap-x snap-mandatory scroll-px-5 overflow-x-auto px-5')}
        >
          <motion.ul ref={track} style={{ x }} className="flex w-max gap-5">
            {items.map(({ key, node }) => (
              <li key={key} className="w-[min(82vw,37.5rem)] shrink-0 snap-start">
                {node}
              </li>
            ))}
          </motion.ul>
        </div>
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" aria-label={previous} onClick={() => step(-1)} className={arrowClass}>
            <ChevronLeft className="size-5" aria-hidden="true" />
          </button>
          <button type="button" aria-label={next} onClick={() => step(1)} className={arrowClass}>
            <ChevronRight className="size-5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  )
}
