'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'

export const arrowClass =
  'flex size-12 items-center justify-center rounded-full bg-ink text-white outline-none transition-[opacity,transform,background-color] duration-200 ease-out hover:scale-105 active:scale-95 focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-35 disabled:hover:scale-100 motion-reduce:transition-none'

interface CarouselProps {
  label: string
  previous: string
  next: string
  onDark?: boolean
  itemClassName: string
  items: { key: string; node: React.ReactNode }[]
}

// A native scrolling row, so touch, trackpad and keyboard all work. Cards that
// are not fully in view fade back, like the reference design.
export function Carousel({ label, previous, next, onDark, itemClassName, items }: CarouselProps) {
  const rail = useRef<HTMLUListElement>(null)
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null)
  const [state, setState] = useState({ progress: 0, size: 0.4, start: true, end: false })
  const [visible, setVisible] = useState<Set<string>>(() => new Set(items.slice(0, 1).map((item) => item.key)))

  const measure = useCallback(() => {
    const el = rail.current
    if (!el) return
    const room = el.scrollWidth - el.clientWidth
    setState({
      progress: room > 0 ? Math.min(1, Math.max(0, el.scrollLeft / room)) : 0,
      size: Math.min(1, el.clientWidth / el.scrollWidth),
      start: el.scrollLeft < 8,
      end: el.scrollLeft > room - 8,
    })
  }, [])

  useEffect(() => {
    const el = rail.current
    if (!el) return
    const resize = new ResizeObserver(measure)
    resize.observe(el)
    const seen = new IntersectionObserver(
      (entries) =>
        setVisible((current) => {
          const updated = new Set(current)
          for (const entry of entries) {
            const key = (entry.target as HTMLElement).dataset.key!
            if (entry.intersectionRatio > 0.72) updated.add(key)
            else updated.delete(key)
          }
          return updated
        }),
      { root: el, threshold: [0.5, 0.72, 0.9] }
    )
    Array.from(el.children).forEach((child) => seen.observe(child))
    return () => {
      resize.disconnect()
      seen.disconnect()
    }
  }, [measure])

  function step(direction: 1 | -1) {
    const el = rail.current
    const card = el?.firstElementChild
    if (!el || !card) return
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
    el.scrollBy({ left: direction * (card.clientWidth + 16), behavior })
  }

  return (
    <div role="group" aria-label={label}>
      <ul
        ref={rail}
        tabIndex={0}
        aria-label={label}
        onScroll={measure}
        onPointerDown={(event) => {
          if (event.pointerType !== 'mouse' || (event.target as HTMLElement).closest('a, button')) return
          drag.current = { x: event.clientX, left: event.currentTarget.scrollLeft, moved: false }
          event.currentTarget.setPointerCapture(event.pointerId)
        }}
        onPointerMove={(event) => {
          if (!drag.current) return
          const delta = event.clientX - drag.current.x
          if (Math.abs(delta) > 5) drag.current.moved = true
          event.currentTarget.scrollLeft = drag.current.left - delta
        }}
        onClickCapture={(event) => {
          if (drag.current?.moved) {
            event.preventDefault()
            event.stopPropagation()
            drag.current.moved = false
          }
        }}
        onPointerUp={() => {
          if (drag.current && !drag.current.moved) drag.current = null
          else if (drag.current) {
            const current = drag.current
            window.setTimeout(() => {
              if (drag.current === current) drag.current = null
            }, 0)
          }
        }}
        onPointerCancel={() => (drag.current = null)}
        className="site-rail flex cursor-grab snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 py-2 outline-none select-none focus-visible:ring-3 focus-visible:ring-ring active:cursor-grabbing active:snap-none lg:scroll-px-[max(2.5rem,calc((100vw-75rem)/2+2.5rem))] lg:px-[max(2.5rem,calc((100vw-75rem)/2+2.5rem))]"
      >
        {items.map(({ key, node }) => (
          <li
            key={key}
            data-key={key}
            className={cn(
              'shrink-0 snap-start transition-[opacity,scale] duration-500 ease-out motion-reduce:transition-none',
              !visible.has(key) && 'md:scale-[0.94] md:opacity-45',
              itemClassName
            )}
          >
            {node}
          </li>
        ))}
      </ul>
      <div className="site-wrap mt-6 grid grid-cols-[1fr_auto_1fr] items-center">
        <span aria-hidden="true" className={cn('relative col-start-2 h-1.5 w-16 overflow-hidden rounded-full', onDark ? 'bg-white/20' : 'bg-border')}>
          <span
            className={cn('absolute inset-y-0 rounded-full transition-[left,width] duration-150 ease-out motion-reduce:transition-none', onDark ? 'bg-white' : 'bg-primary')}
            style={{ width: `${state.size * 100}%`, left: `${state.progress * (1 - state.size) * 100}%` }}
          />
        </span>
        <span className="flex justify-end gap-2">
          <button type="button" aria-label={previous} disabled={state.start} onClick={() => step(-1)} className={cn(arrowClass, onDark && 'bg-white text-ink')}>
            <ChevronLeft className="size-5" aria-hidden="true" />
          </button>
          <button type="button" aria-label={next} disabled={state.end} onClick={() => step(1)} className={cn(arrowClass, onDark && 'bg-white text-ink')}>
            <ChevronRight className="size-5" aria-hidden="true" />
          </button>
        </span>
      </div>
    </div>
  )
}
