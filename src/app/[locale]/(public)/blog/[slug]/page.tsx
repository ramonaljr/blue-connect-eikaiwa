import type { Metadata } from 'next'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { LogoMark } from '@/components/brand/logo'
import { ArticleTileCard } from '@/components/site/article-grid'
import { FinalCta } from '@/components/site/final-cta'
import { PillLink } from '@/components/site/pill'
import { SpeakButton } from '@/components/site/speak-button'
import { articleTiles } from '@/content/article-tiles'
import { articleBySlug, articles, articleText } from '@/content/articles'
import { Link } from '@/i18n/navigation'

type Props = { params: Promise<{ locale: string; slug: string }> }

export function generateStaticParams() {
  return articles.map(({ slug }) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params
  const article = articleBySlug(slug)
  if (!article) return {}
  const { title: name, summary: description } = articleText(article, locale)
  const title = `${name} | Blue Connect Eikaiwa`
  return { title, description, openGraph: { title, description, type: 'article', siteName: 'Blue Connect Eikaiwa', images: [article.cover.src] } }
}

export default async function ArticlePage({ params }: Props) {
  const { locale, slug } = await params
  setRequestLocale(locale)
  const article = articleBySlug(slug)
  if (!article) notFound()

  const t = await getTranslations('site')
  const text = articleText(article, locale)
  const at = articles.indexOf(article)
  const related = await articleTiles([1, 2, 3].map((step) => articles[(at + step) % articles.length]), locale)
  const by = (
    <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-secondary"><LogoMark className="h-5" /></span>
  )

  return (
    <>
      <article>
        <div className="site-wrap pt-28 lg:pt-38">
          <Link href="/blog" className="inline-flex min-h-11 items-center rounded-sm text-sm font-semibold text-primary outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring">
            {t('blogPage.back')}
          </Link>
          <header className="mt-6 max-w-[52rem] lg:ml-40">
            <p className="w-fit rounded-[4px] bg-secondary px-2 py-1 text-sm">{t(`blogPage.categories.${article.category}`)}</p>
            <h1 className="type-h2 mt-4 lg:text-[3.25rem]">{text.title}</h1>
            <p className="mt-4 text-muted-foreground">{text.summary}</p>
            <div className="mt-6 flex items-center gap-3 text-sm">
              {by}
              <p>
                <span className="block font-semibold">{t('blogPage.by')}</span>
                <span className="text-muted-foreground">{t('blogPage.minutes', { count: article.minutes })}</span>
              </p>
            </div>
          </header>
          <Image src={article.cover} alt="" preload sizes="(min-width: 1200px) 1120px, 92vw" className="mt-10 aspect-[4/3] w-full rounded-[20px] object-cover md:aspect-[2/1]" />
        </div>

        <div className="site-wrap grid gap-12 py-14 lg:grid-cols-[38.75rem_20rem] lg:justify-center lg:gap-10 lg:py-24">
          <div className="flex flex-col gap-10">
            <p>{text.intro}</p>
            {text.sections.map((section) => (
              <section key={section.heading}>
                <h2 className="type-h3 lg:text-[1.75rem]">{section.heading}</h2>
                <p className="mt-4">{section.body}</p>
                {section.phrases && (
                  <ul className="mt-5 divide-y divide-border border-y border-border">
                    {section.phrases.map((phrase) => (
                      <li key={phrase.en} className="flex items-center gap-4 py-3">
                        <span className="flex-1">
                          <span lang="en" className="block font-bold">{phrase.en}</span>
                          <span lang="ja" className="text-sm text-muted-foreground">{phrase.ja}</span>
                        </span>
                        <SpeakButton text={phrase.en} />
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
            <aside className="rounded-[14px] border border-[#e8cf87] bg-[#fbeec6] p-5">
              <h2 className="type-tag">{t('blogPage.tryTitle')}</h2>
              <p className="mt-2 font-bold">{text.tryThis}</p>
            </aside>
            <div className="flex items-start gap-5 rounded-[20px] border-2 border-border bg-muted p-6">
              {by}
              <div>
                <p className="type-card">{t('blogPage.by')}</p>
                <p className="mt-2 text-sm">{t('blogPage.byBody')}</p>
                <Link href="/about" className="mt-1 inline-flex min-h-11 items-center rounded-sm text-sm font-semibold text-primary outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring">
                  {t('nav.about')}
                </Link>
              </div>
            </div>
          </div>
          <aside className="flex flex-col items-start gap-4 self-start rounded-[20px] bg-[#4d5876] p-7 text-white lg:sticky lg:top-24">
            <h2 className="type-h3">{t('blogPage.promptTitle')}</h2>
            <p className="text-white/90">{t('blogPage.promptBody')}</p>
            <PillLink href="/courses/ai-chat" tone="light">{t('phrases.practice')}</PillLink>
          </aside>
        </div>
      </article>

      <section className="site-section bg-muted">
        <div className="site-wrap flex flex-col gap-10">
          <h2 className="type-h2">{t('blogPage.related')}</h2>
          <ul className="grid gap-6 md:grid-cols-3">
            {related.map((tile) => (
              <li key={tile.slug}><ArticleTileCard article={tile} sizes="(min-width: 768px) 350px, 92vw" /></li>
            ))}
          </ul>
        </div>
      </section>
      <FinalCta />
    </>
  )
}
