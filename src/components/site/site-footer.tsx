import { useTranslations } from 'next-intl'
import { ArrowUpRight } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import { siteNav } from './site-nav'

const big = [
  { href: '/courses/ai-chat', key: 'chat' },
  { href: '/courses/ai-voice', key: 'voice' },
  { href: '/courses/tutor-lessons', key: 'tutor' },
  { href: '/courses/daily-conversation', key: 'daily' },
  { href: '/courses/toeic', key: 'toeic' },
] as const

const focus = 'rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-white'

export function SiteFooter() {
  const t = useTranslations('site')
  return (
    <footer className="bg-ink text-white">
      <div className="site-wrap flex flex-col gap-14 pt-16 pb-8 lg:gap-20 lg:pt-20">
        <nav aria-label={t('footer.label')} className="grid grid-cols-2 gap-x-6 sm:grid-cols-3 lg:flex lg:justify-between">
          {[{ href: '/', key: 'home' } as const, ...siteNav].map(({ href, key }) => (
            <Link key={key} href={href} className={`group flex min-h-11 items-center gap-1 text-sm font-semibold ${focus}`}>
              {t(`nav.${key}`)}
              <ArrowUpRight aria-hidden="true" className="size-4 -translate-x-1 translate-y-1 opacity-0 transition group-hover:translate-0 group-hover:opacity-100 motion-reduce:transition-none" />
            </Link>
          ))}
        </nav>
        <div className="grid gap-14 lg:grid-cols-2 lg:gap-20 lg:pb-16">
          <div>
            <p className="type-h2">Blue Connect</p>
            <p className="mt-4 max-w-100 text-ink-muted">{t('footer.tagline')}</p>
            <p className="mt-8 text-sm font-semibold">{t('footer.signupNote')}</p>
            <div className="mt-4 flex w-full max-w-88 items-center justify-between gap-2 rounded-full bg-white p-1 pl-5 text-ink">
              <span className="text-sm text-muted-foreground">{t('footer.signupLine')}</span>
              <Link href="/signup" className="flex min-h-11 items-center rounded-full bg-ink px-5 text-[0.9375rem] font-bold whitespace-nowrap text-white outline-none hover:bg-primary focus-visible:ring-3 focus-visible:ring-ring">
                {t('common.start')}
              </Link>
            </div>
          </div>
          <ul className="flex flex-col items-start gap-3">
            {big.map(({ href, key }) => (
              <li key={key}>
                <Link href={href} className={`block text-2xl leading-tight font-bold tracking-[-0.02em] text-white/90 transition-colors hover:text-tape sm:text-[2.25rem] ${focus}`}>
                  {t(`footer.links.${key}`)}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="flex flex-col gap-3 text-sm text-white/85 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-8">
          <p>{t('footer.copyright')}</p>
          <p>{t('footer.photos')}</p>
          <p className="flex gap-5">
            <Link href="/privacy" className={`flex min-h-11 items-center font-semibold hover:underline ${focus}`}>{t('footer.privacy')}</Link>
            <Link href="/terms" className={`flex min-h-11 items-center font-semibold hover:underline ${focus}`}>{t('footer.terms')}</Link>
          </p>
        </div>
      </div>
    </footer>
  )
}
