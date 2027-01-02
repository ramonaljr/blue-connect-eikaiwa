'use client'

import { useId, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Plus } from 'lucide-react'

interface ProgramTopicsProps {
  title: string
  soon?: {
    title: string
    body: string
    cta: React.ReactNode
  }
  topics: { num: string; title: string; body: string }[]
}

export function ProgramTopics({ title, soon, topics }: ProgramTopicsProps) {
  const [open, setOpen] = useState(true)
  const still = useReducedMotion()
  const buttonId = useId()
  const panelId = useId()

  return (
    <div className="rounded-[18px] bg-white p-5 md:p-7">
      <button
        id={buttonId}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
        className="type-card flex min-h-11 w-full cursor-pointer items-center justify-between rounded-md text-left text-primary outline-none focus-visible:ring-3 focus-visible:ring-ring"
      >
        <span>{title}</span>
        <motion.span
          aria-hidden="true"
          animate={{ rotate: open ? 45 : 0 }}
          transition={still ? { duration: 0 } : { type: 'spring', stiffness: 320, damping: 24 }}
          className="flex size-5 shrink-0 items-center justify-center"
        >
          <Plus className="size-5" aria-hidden="true" />
        </motion.span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={panelId}
            role="region"
            aria-labelledby={buttonId}
            initial={still ? { opacity: 1, height: 'auto' } : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={still ? { opacity: 0, height: 0 } : { opacity: 0, height: 0 }}
            transition={still ? { duration: 0 } : { duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            {soon && (
              <div className="mt-4 rounded-[14px] border border-[#e2c33a] bg-[#fff9d6] p-4 text-sm">
                <p className="font-bold">{soon.title}</p>
                <p className="mt-1">{soon.body}</p>
                {soon.cta}
              </div>
            )}
            <ol className="mt-5 flex flex-col gap-6">
              {topics.map((topic) => (
                <li key={topic.num} className="grid grid-cols-[3rem_1fr]">
                  <span aria-hidden="true" className="font-bold text-primary tabular-nums">{topic.num}</span>
                  <div>
                    <h4 className="font-bold">{topic.title}</h4>
                    <p className="mt-1 text-sm text-muted-foreground">{topic.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
