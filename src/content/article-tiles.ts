import { getTranslations } from 'next-intl/server'
import type { ArticleTile } from '@/components/site/article-grid'
import { articleText, type Article } from './articles'

export async function articleTiles(list: Article[], locale: string): Promise<ArticleTile[]> {
  const t = await getTranslations({ locale, namespace: 'site.blogPage' })
  return list.map((article) => ({
    slug: article.slug,
    category: article.category,
    categoryLabel: t(`categories.${article.category}`),
    minutes: t('minutes', { count: article.minutes }),
    title: articleText(article, locale).title,
    summary: articleText(article, locale).summary,
    cover: article.cover,
  }))
}
