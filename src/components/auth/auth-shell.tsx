import Image from 'next/image'
import { useTranslations } from 'next-intl'
import grain from '@/assets/art/grain.png'
import torn from '@/assets/art/tape-torn.webp'
import student from '@/assets/site/hero.webp'
import { LanguageToggle } from '@/components/layout/language-toggle'
import { Doodle } from '@/components/site/doodle'
import { Pop } from '@/components/site/motion'
import { SiteLogo } from '@/components/site/site-logo'
import { SiteShell } from '@/components/site/site-shell'
import { Link } from '@/i18n/navigation'

export function AuthShell({ panel, children }: { panel: 'panelLogin' | 'panelSignup'; children: React.ReactNode }) {
  const t = useTranslations('auth')
  const ts = useTranslations('site')

  return (
    <SiteShell className="grid lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative isolate hidden flex-col justify-between overflow-hidden p-12 text-white lg:flex xl:p-14">
        <div aria-hidden="true" className="site-hero-bg absolute inset-0 -z-20">
          <div className="site-grain size-full" style={{ backgroundImage: `url(${grain.src})` }} />
        </div>
        <p className="type-h2 max-w-[34rem]">{t(panel)}</p>
        <div className="relative mx-auto h-[30rem] w-full max-w-[25rem]">
          <Pop from={{ opacity: 0, x: 46, y: 16, rotate: 4 }} duration={1.5} bounce={0.2} delay={0.4} className="absolute -top-2 -left-10 w-[72%]">
            <Image src={torn} alt="" sizes="300px" className="h-auto w-full" />
          </Pop>
          <Pop from={{ opacity: 0, rotate: 0 }} rotate={-4} duration={1.6} className="absolute inset-x-4 top-4 h-[25rem] overflow-hidden rounded-[28px] border-[6px] border-white bg-secondary">
            <Image src={student} alt={ts('auth.photo')} sizes="370px" preload className="size-full object-cover object-[50%_35%]" />
          </Pop>
          <Pop from={{ scale: 0 }} rotate={-2} delay={0.5} className="absolute bottom-0 -left-4 max-w-[19rem] rounded-[16px] bg-white p-5 text-ink shadow-[0_12px_40px_rgb(8_18_60/0.18)]">
            <p lang="ja" className="text-sm text-muted-foreground">{t('panelThink')}</p>
            <p lang="en" className="type-card mt-1">{t('panelSay')}</p>
          </Pop>
          <Pop from={{ scale: 0 }} bounce={0.5} delay={0.6} className="absolute top-20 -right-16 text-white/90">
            <Doodle name="spark" className="size-20" />
          </Pop>
        </div>
      </aside>

      <div className="flex min-h-dvh flex-col px-5 py-5 sm:px-8">
        <div className="flex items-center justify-between">
          <Link href="/" className="rounded-md py-2 outline-none focus-visible:ring-3 focus-visible:ring-ring"><SiteLogo /></Link>
          <LanguageToggle />
        </div>
        <main id="main" className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-10">{children}</main>
      </div>
    </SiteShell>
  )
}
