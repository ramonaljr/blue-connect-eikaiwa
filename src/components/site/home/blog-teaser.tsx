import { useTranslations } from 'next-intl'
import { articles } from '@/content/articles'
import { ArticleCard } from '../article-card'
import { PillLink } from '../pill'
import { Eyebrow } from '../tape'

export function BlogTeaser() {
  const t = useTranslations('site.blog')
  return (
    <section className="site-section">
      <div className="site-wrap flex flex-col gap-10">
        <div className="flex flex-col gap-4">
          <Eyebrow>{t('eyebrow')}</Eyebrow>
          <h2 className="type-h2">{t('title')}</h2>
          <p className="max-w-137 text-muted-foreground">{t('body')}</p>
        </div>
        <ul className="grid gap-4 md:grid-cols-3">
          {articles.slice(0, 3).map((article) => (
            <li key={article.slug}><ArticleCard article={article} /></li>
          ))}
        </ul>
        <PillLink href="/blog" tone="dark" className="mx-auto">{t('all')}</PillLink>
      </div>
    </section>
  )
}
