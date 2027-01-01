import Image from 'next/image'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { ArticleGrid } from '@/components/site/article-grid'
import { Doodle } from '@/components/site/doodle'
import { FinalCta } from '@/components/site/final-cta'
import { Pop } from '@/components/site/motion'
import { PillLink } from '@/components/site/pill'
import { articleTiles } from '@/content/article-tiles'
import { articleCategories, articles } from '@/content/articles'
import { siteMetadata } from '@/lib/site-metadata'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props) {
  return siteMetadata((await params).locale, 'blog')
}

export default async function BlogPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations('site.blogPage')
  const [featured, ...rest] = await articleTiles(articles, locale)

  return (
    <>
      <div className="site-wrap pt-32 pb-14 lg:pt-42 lg:pb-24">
        <Pop from={{ scale: 0 }} bounce={0.5} className="w-fit text-primary">
          <Doodle name="completeBeginners" className="size-16" />
        </Pop>
        <h1 className="type-display mt-4 max-w-[56rem]">{t('title')}</h1>
        <p className="mt-5 max-w-120 text-muted-foreground">{t('body')}</p>

        <section aria-label={t('featured')} className="mt-14 grid overflow-hidden rounded-[24px] bg-ink p-1.5 text-white md:grid-cols-[1.05fr_1fr] lg:mt-20">
          <Image src={featured.cover} alt="" preload sizes="(min-width: 768px) 580px, 92vw" className="aspect-[4/3] w-full rounded-[18px] object-cover md:aspect-[576/366]" />
          <div className="flex flex-col items-start justify-center gap-4 p-5 md:p-9">
            <p className="flex gap-2 text-sm">
              <span className="rounded-[4px] bg-white px-2 py-1 text-ink">{featured.categoryLabel}</span>
              <span className="rounded-[4px] bg-white px-2 py-1 text-ink">{featured.minutes}</span>
            </p>
            <h2 className="type-h3 lg:text-[2.125rem]">{featured.title}</h2>
            <p className="text-ink-muted">{featured.summary}</p>
            <PillLink href={`/blog/${featured.slug}`} tone="light">{t('read')}</PillLink>
          </div>
        </section>

        <div className="mt-10 border-t-2 border-border pt-10">
          <ArticleGrid
            label={t('filter')}
            all={t('all')}
            categories={articleCategories.filter((key) => rest.some((article) => article.category === key)).map((key) => ({ key, label: t(`categories.${key}`) }))}
            articles={rest}
          />
        </div>
      </div>
      <FinalCta />
    </>
  )
}
