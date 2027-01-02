'use client'

import { useTranslations } from 'next-intl'
import { VocabularyPopup } from './vocabulary-popup'

interface ContentBlock {
  type: string
  content?: string
  title?: string
  items?: Array<{
    word: string
    reading?: string
    meaning: string
    meaning_ja?: string
    example?: string
  }>
  src?: string
  alt?: string
  caption?: string
  english?: string
  japanese?: string
}

interface UnitContentRendererProps {
  content: Record<string, unknown>
  locale: string
}

// Unit text marks emphasis as **bold**; every odd piece of the split is bold.
function withBold(text: string) {
  return text.split(/\*\*(.*?)\*\*/g).map((piece, i) => (i % 2 ? <strong key={i}>{piece}</strong> : piece))
}

export function UnitContentRenderer({ content, locale }: UnitContentRendererProps) {
  const t = useTranslations('unitPage')
  const blocks = (content as { blocks?: ContentBlock[] })?.blocks ?? []

  if (blocks.length === 0) {
    return <p className="rounded-[2rem] bg-secondary px-6 py-10 text-base text-muted-foreground">{t('empty')}</p>
  }

  return (
    <div className="space-y-8">
      {blocks.map((block, i) => {
        switch (block.type) {
          case 'text':
            return (
              <div key={i} className="max-w-prose space-y-4 text-base leading-relaxed md:text-lg md:leading-relaxed">
                {block.content?.split('\n\n').map((para, j) => <p key={j}>{withBold(para)}</p>)}
              </div>
            )
          case 'vocabulary':
            return (
              <section key={i}>
                <h2 className="text-xl font-bold">{t('vocabulary')}</h2>
                <ul className="mt-3 divide-y divide-border border-y border-border">
                  {block.items?.map((item, j) => (
                    <li key={j}>
                      <VocabularyPopup item={item} locale={locale} />
                    </li>
                  ))}
                </ul>
              </section>
            )
          case 'grammar':
            return (
              <section key={i} className="rounded-3xl bg-accent px-5 py-5 text-accent-foreground md:px-7 md:py-6">
                <h2 className="text-lg font-bold">{block.title}</h2>
                <p className="mt-2 max-w-prose text-base leading-relaxed whitespace-pre-line">
                  {block.content && withBold(block.content)}
                </p>
              </section>
            )
          case 'image':
            return (
              <figure key={i}>
                {/* eslint-disable-next-line @next/next/no-img-element -- external unit content URLs */}
                <img src={block.src} alt={block.alt ?? ''} className="max-h-80 rounded-3xl object-contain" />
                {block.caption && (
                  <figcaption className="mt-2 text-[0.9375rem] text-muted-foreground">{block.caption}</figcaption>
                )}
              </figure>
            )
          case 'audio':
            return <audio key={i} controls aria-label={t('audio')} className="w-full" src={block.src} />
          case 'example':
            return (
              <blockquote key={i} className="rounded-3xl bg-secondary px-5 py-4 md:px-7 md:py-5">
                <p className="text-lg font-semibold">{block.english}</p>
                <p className="mt-1 text-base text-muted-foreground">{block.japanese}</p>
              </blockquote>
            )
          default:
            return null
        }
      })}
    </div>
  )
}
