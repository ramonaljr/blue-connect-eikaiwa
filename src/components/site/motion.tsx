'use client'

import { useRef } from 'react'
import { MotionConfig, motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion'
import type { TargetAndTransition } from 'framer-motion'
import { cn } from '@/lib/utils'

export function SiteMotion({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>
}

interface PopProps {
  from: TargetAndTransition
  /** Resting tilt in degrees. */
  rotate?: number
  duration?: number
  bounce?: number
  delay?: number
  /** Play when scrolled into view instead of on load. */
  inView?: boolean
  amount?: number
  className?: string
  children?: React.ReactNode
}

// One spring entrance: from a small offset, scale or tilt to its resting place.
export function Pop({ from, rotate = 0, duration = 1.2, bounce = 0.3, delay = 0, inView, amount = 0.2, className, children }: PopProps) {
  const rest = { opacity: 1, x: 0, y: 0, scale: 1, rotate }
  const play = inView ? { whileInView: rest, viewport: { once: true, amount } } : { animate: rest }
  return (
    <motion.div
      initial={{ rotate, ...from }}
      {...play}
      transition={{ type: 'spring', duration, bounce, delay }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

// Moves its child slightly against the scroll. The child should fill the frame.
export function Parallax({ y = 30, className, children }: { y?: number; className?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const still = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const shift = useTransform(scrollYProgress, [0, 1], [-y, y])
  return (
    <div ref={ref} className={cn('relative overflow-hidden', className)}>
      <motion.div style={{ y: still ? 0 : shift, top: -y, bottom: -y }} className="absolute inset-x-0">
        {children}
      </motion.div>
    </div>
  )
}

// A coloured panel that grows up from below as its card scrolls into view.
export function RisingPanel({ delay = 0, className, style }: { delay?: number; className?: string; style?: React.CSSProperties }) {
  const ref = useRef<HTMLDivElement>(null)
  const still = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] })
  const start = Math.min(0.4, Math.max(0, delay))
  const progress = useSpring(useTransform(scrollYProgress, [start, 1], [0, 1]), { stiffness: 200, damping: 42 })
  const y = useTransform(progress, [0, 1], [360, 0])
  const scale = useTransform(progress, [0, 1], [0.6, 1])
  const opacity = useTransform(progress, [0, 1], [0.65, 1])
  return (
    <div ref={ref} aria-hidden="true" className="site-rising absolute inset-0 -z-10">
      <motion.div style={{ ...style, ...(still ? {} : { y, scale, opacity }) }} className={cn('size-full', className)} />
    </div>
  )
}
