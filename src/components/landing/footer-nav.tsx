import { useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'
import { Logo } from '@/components/brand/logo'

// Only links to pages that exist. Add terms, privacy and contact here once
// those pages are published.
const links = [
  { href: '/courses', key: 'courses' },
  { href: '/tutors', key: 'tutors' },
  { href: '/pricing', key: 'pricing' },
] as const

export function FooterNav() {
  const t = useTranslations('landing.footer')
  const tn = useTranslations('nav')
  const tc = useTranslations('common')

  return (
    <footer className="bg-ink text-ink-foreground">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-5 py-10 md:flex-row md:items-end md:justify-between">
        <div>
          <Logo className="text-ink-foreground" />
          <p className="mt-3 text-sm text-ink-muted">{t('copyright')}</p>
        </div>
        <nav aria-label={t('label')} className="-mx-3 flex flex-wrap">
          {links.map(({ href, key }) => (
            <Link key={key} href={href} className="flex h-11 items-center px-3 text-[0.9375rem] text-ink-foreground underline-offset-4 hover:underline">
              {tn(key)}
            </Link>
          ))}
          <Link href="/login" className="flex h-11 items-center px-3 text-[0.9375rem] text-ink-foreground underline-offset-4 hover:underline">
            {tc('login')}
          </Link>
        </nav>
      </div>
    </footer>
  )
}
