import { useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'
import { Logo } from '@/components/brand/logo'
import { LanguageToggle } from '@/components/layout/language-toggle'

export function AuthShell({ panel, children }: { panel: 'panelLogin' | 'panelSignup'; children: React.ReactNode }) {
  const t = useTranslations('auth')

  return (
    <div className="grid min-h-dvh lg:grid-cols-[1.05fr_1fr]">
      <aside className="hidden flex-col justify-between bg-ink p-12 text-ink-foreground lg:flex xl:p-16">
        <Link href="/" className="self-start rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring">
          <Logo className="text-ink-foreground" />
        </Link>
        <div aria-hidden="true" className="max-w-lg">
          <p lang="ja" className="w-fit rounded-3xl rounded-bl-md border-2 border-ink-muted/60 px-6 py-4 text-xl text-ink-muted">{t('panelThink')}</p>
          <svg viewBox="0 0 120 72" fill="none" className="ml-16 h-18 w-30">
            <path d="M12 -2C12 42 104 24 104 74" className="stroke-ink-line" strokeWidth="5" />
          </svg>
          <p lang="en" className="ml-16 w-fit rounded-3xl rounded-tr-md bg-primary px-7 py-5 text-3xl leading-snug font-semibold text-primary-foreground">{t('panelSay')}</p>
        </div>
        <p className="text-4xl leading-tight font-bold text-balance xl:text-5xl">{t(panel)}</p>
      </aside>

      <div className="flex flex-col px-5 py-5 sm:px-8">
        <div className="flex items-center justify-between lg:justify-end">
          <Link href="/" className="rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring lg:hidden">
            <Logo />
          </Link>
          <LanguageToggle />
        </div>
        <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-10">{children}</main>
      </div>
    </div>
  )
}
