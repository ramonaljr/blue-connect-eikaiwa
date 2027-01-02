'use client'

import { useState } from 'react'
import Image from 'next/image'
import type { StaticImageData } from 'next/image'
import { ArrowUpRight } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import { Link } from '@/i18n/navigation'
import { cn } from '@/lib/utils'

export interface ArticleTile {
  slug: string
  category: string
  categoryLabel: string
  minutes: string
  title: string
  summary: string
  cover: StaticImageData
}

export function ArticleTileCard({ article, sizes }: { article: ArticleTile; sizes: string }) {
  return (
    <Link href={`/blog/${article.slug}`} className="group/tile flex h-full flex-col rounded-[20px] border-2 border-border bg-white p-1 outline-none transition-[border-color,transform,box-shadow] duration-250 ease-out hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-[0_10px_28px_rgb(20_24_38/0.08)] focus-visible:ring-3 focus-visible:ring-ring motion-reduce:transition-none">
      <span className="block aspect-[416/300] overflow-hidden rounded-[16px]">
        <Image src={article.cover} alt="" sizes={sizes} className="size-full object-cover transition-transform duration-500 ease-out group-hover/tile:scale-104 motion-reduce:transition-none" />
      </span>
      <span className="flex flex-1 flex-col p-4">
        <span role="heading" aria-level={3} className="type-card">{article.title}</span>
        <span className="mt-2 mb-5 text-sm text-muted-foreground">{article.summary}</span>
        <span className="mt-auto flex items-center gap-2 text-sm">
          <span className="rounded-[4px] bg-secondary px-2 py-1">{article.categoryLabel}</span>
          <span className="text-muted-foreground">{article.minutes}</span>
          <span aria-hidden="true" className="ml-auto flex size-10 items-center justify-center rounded-full bg-secondary transition-colors group-hover/tile:bg-primary group-hover/tile:text-white">
            <ArrowUpRight className="size-4.5" />
          </span>
        </span>
      </span>
    </Link>
  )
}

interface ArticleGridProps {
  label: string
  all: string
  categories: { key: string; label: string }[]
  articles: ArticleTile[]
}

export function ArticleGrid({ label, all, categories, articles }: ArticleGridProps) {
  const [chosen, setChosen] = useState('')
  const shown = articles.filter((article) => !chosen || article.category === chosen)
  return (
    <div className="grid gap-8 lg:grid-cols-[12.5rem_1fr] lg:gap-12">
      <div role="group" aria-label={label} className="site-rail -mx-5 flex gap-2 self-start overflow-x-auto px-5 py-1 lg:sticky lg:top-24 lg:mx-0 lg:flex-col lg:px-0">
        {[{ key: '', label: all }, ...categories].map((category) => (
          <button
            key={category.key}
            type="button"
            aria-pressed={chosen === category.key}
            onClick={() => setChosen(category.key)}
            className={cn(
              'min-h-11 shrink-0 rounded-full border-2 px-5 text-left text-sm font-semibold outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring',
              chosen === category.key ? 'border-ink bg-ink text-white' : 'border-border bg-muted hover:border-primary/50'
            )}
          >
            {category.label}
          </button>
        ))}
      </div>
      <ul aria-live="polite" className="grid content-start gap-x-6 gap-y-10 sm:grid-cols-2">
        <AnimatePresence mode="popLayout" initial={false}>
          {shown.map((article) => (
            <motion.li
              key={article.slug}
              layout
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ type: 'spring', duration: 0.5, bounce: 0.15 }}
            >
              <ArticleTileCard article={article} sizes="(min-width: 1024px) 430px, (min-width: 640px) 46vw, 92vw" />
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </div>
  )
}
