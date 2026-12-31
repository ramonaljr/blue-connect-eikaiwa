import { useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'
import { buttonVariants } from '@/components/ui/button-variants'
import { cn } from '@/lib/utils'

export function ClosingCta() {
  const t = useTranslations('landing.closing')

  return (
    <section className="relative overflow-hidden bg-ink text-ink-foreground">
      <svg viewBox="0 0 1440 260" preserveAspectRatio="none" fill="none" aria-hidden="true" className="absolute inset-x-0 bottom-0 h-48 w-full md:h-64">
        <path d="M-10 200C260 200 420 40 720 40s460 160 730 160" className="stroke-ink-line" strokeWidth="5" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="relative mx-auto max-w-6xl px-5 pt-24 pb-52 text-center md:pt-36 md:pb-72">
        <h2 className="text-[clamp(2.25rem,7.5vw,5.5rem)] leading-[1.15] font-bold tracking-tight">
          <span className="block">{t('title1')}</span>
          <span className="block">{t('title2')}</span>
        </h2>
        <Link href="/signup" className={cn(buttonVariants({ size: 'xl' }), 'mt-10 bg-ink-foreground px-8 text-ink hover:bg-ink-foreground/90')}>
          {t('cta')}
        </Link>
        <p className="mt-4 text-ink-muted">{t('note')}</p>
      </div>
    </section>
  )
}
