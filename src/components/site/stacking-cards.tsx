'use client'

import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion'
import type { MotionValue } from 'framer-motion'

const TOP = 86

function Card({ index, count, progress, children }: { index: number; count: number; progress: MotionValue<number>; children: React.ReactNode }) {
  const still = useReducedMotion()
  const last = index === count - 1
  const at = index / count
  const range = [at - 1 / count, at, at + 1 / count]
  const scale = useTransform(progress, range, [1.04, 1, last ? 1 : 0.86])
  const y = useTransform(progress, range, [80, 0, 0])
  return (
    <li className="lg:sticky" style={{ top: TOP }}>
      <motion.div style={still ? undefined : { '--card-scale': scale, '--card-y': y } as never} className="origin-top lg:translate-y-[calc(var(--card-y,0)*1px)] lg:scale-[var(--card-scale,1)]">
        {children}
      </motion.div>
    </li>
  )
}

// Full-width cards that pile up: each one slides over the last, which shrinks back.
export function StackingCards({ items }: { items: { key: string; node: React.ReactNode }[] }) {
  const list = useRef<HTMLUListElement>(null)
  const { scrollYProgress } = useScroll({ target: list, offset: [`start ${TOP}px`, `end ${TOP}px`] })
  const progress = useSpring(scrollYProgress, { stiffness: 380, damping: 48 })
  return (
    <ul ref={list} className="relative flex flex-col gap-5 lg:gap-10">
      {items.map(({ key, node }, index) => (
        <Card key={key} index={index} count={items.length} progress={progress}>
          {node}
        </Card>
      ))}
    </ul>
  )
}
