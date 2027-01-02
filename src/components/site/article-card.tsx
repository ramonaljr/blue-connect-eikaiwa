import { useLocale, useTranslations } from 'next-intl'
import { ArrowUpRight } from 'lucide-react'
import { articleText, type Article } from '@/content/articles'
import { Link } from '@/i18n/navigation'
import { cn } from '@/lib/utils'

export function ArticleCard({ article, heading: Heading = 'h3', className }: { article: Article; heading?: 'h2' | 'h3'; className?: string }) {
  const locale = useLocale()
  const t = useTranslations('site.blogPage')
  return (
    <Link
      href={`/blog/${article.slug}`}
      className={cn('group/pill flex h-full min-h-80 flex-col rounded-[20px] bg-secondary p-6 outline-none transition-[background-color,transform,box-shadow] duration-250 ease-out hover:-translate-y-0.5 hover:bg-[#dfe8fa] hover:shadow-[0_10px_28px_rgb(20_24_38/0.08)] focus-visible:ring-3 focus-visible:ring-ring motion-reduce:transition-none lg:min-h-115 lg:p-7', className)}
    >
      <Heading className="type-h3 lg:text-[1.625rem]">{articleText(article, locale).title}</Heading>
      <p className="mt-3 text-sm text-muted-foreground">{articleText(article, locale).summary}</p>
      <span className="mt-auto flex items-center gap-1.5 pt-8 text-sm">
        <span className="rounded-[4px] bg-white px-2 py-1">{t(`categories.${article.category}`)}</span>
        <span className="rounded-[4px] bg-white px-2 py-1">{t('minutes', { count: article.minutes })}</span>
        <span aria-hidden="true" className="relative ml-auto size-10 overflow-hidden rounded-full bg-white">
          <ArrowUpRight className="absolute inset-0 m-auto size-4.5 transition-transform duration-300 group-hover/pill:translate-x-8 group-hover/pill:-translate-y-8 motion-reduce:transition-none" />
          <ArrowUpRight className="absolute inset-0 m-auto size-4.5 -translate-x-8 translate-y-8 transition-transform duration-300 group-hover/pill:translate-0 motion-reduce:transition-none" />
        </span>
      </span>
    </Link>
  )
}
