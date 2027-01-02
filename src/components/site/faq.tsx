'use client'

import { useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Plus } from 'lucide-react'
import { Eyebrow } from './tape'

interface FaqProps {
  name: string
  eyebrow: string
  title: string
  body: string
  items: { q: string; a: string }[]
}

export function Faq({ name, eyebrow, title, body, items }: FaqProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null)
  const still = useReducedMotion()

  return (
    <section className="site-section">
      <div className="site-wrap grid gap-10 lg:grid-cols-[21.875rem_1fr] lg:gap-16">
        <div className="flex flex-col gap-4 self-start lg:sticky lg:top-28">
          <Eyebrow>{eyebrow}</Eyebrow>
          <h2 className="type-h2">{title}</h2>
          <p className="text-muted-foreground">{body}</p>
        </div>
        <div>
          {items.map(({ q, a }, index) => {
            const isOpen = openIndex === index
            const buttonId = `${name}-btn-${index}`
            const panelId = `${name}-panel-${index}`
            return (
              <div key={q} className="rounded-[16px] border-b border-border">
                <h3>
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenIndex((current) => (current === index ? null : index))}
                    className="flex min-h-18 w-full cursor-pointer items-center gap-4 rounded-[16px] px-4 py-5 text-left outline-none transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring"
                  >
                    <span aria-hidden="true" className="w-7 shrink-0 text-lg font-bold text-[#a9c1f7] tabular-nums">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span className="type-card flex-1">{q}</span>
                    <motion.span
                      aria-hidden="true"
                      animate={{ rotate: isOpen ? 45 : 0 }}
                      transition={still ? { duration: 0 } : { type: 'spring', stiffness: 320, damping: 24 }}
                      className="flex size-5 shrink-0 items-center justify-center text-primary"
                    >
                      <Plus className="size-5" aria-hidden="true" />
                    </motion.span>
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={panelId}
                      role="region"
                      aria-labelledby={buttonId}
                      initial={still ? { opacity: 1, height: 'auto' } : { opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={still ? { opacity: 0, height: 0 } : { opacity: 0, height: 0 }}
                      transition={still ? { duration: 0 } : { duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <p className="max-w-[38rem] pr-6 pb-6 pl-15 text-muted-foreground">{a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
