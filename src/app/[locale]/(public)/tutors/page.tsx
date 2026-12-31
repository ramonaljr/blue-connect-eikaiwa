import { useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'
import { buttonVariants } from '@/components/ui/button-variants'
import { BookingDemo } from '@/components/landing/booking-demo'
import { ClosingCta } from '@/components/landing/closing-cta'
import { FooterNav } from '@/components/landing/footer-nav'
import { LessonFlow } from '@/components/landing/lesson-flow'

const heading = 'text-3xl leading-tight font-bold tracking-tight md:text-5xl md:leading-[1.15]'

export default function TutorsPage() {
  const t = useTranslations('tutorsPage')

  return (
    <main>
      <section className="mx-auto max-w-6xl px-5 pt-12 pb-20 md:pt-20 md:pb-28">
        <h1 className="max-w-4xl text-4xl leading-tight font-extrabold tracking-tight md:text-7xl md:leading-[1.1]">{t('title')}</h1>
        <div className="mt-6 flex flex-col gap-6 md:flex-row md:items-end md:justify-between md:gap-12">
          <p className="max-w-xl text-lg leading-relaxed text-muted-foreground">{t('subtitle')}</p>
          <Link href="/signup" className={buttonVariants({ size: 'xl', className: 'shrink-0 self-start md:self-auto' })}>{t('cta')}</Link>
        </div>
        <h2 className="mt-16 text-2xl font-bold md:mt-24 md:text-3xl">{t('book.title')}</h2>
        <p className="mt-2 mb-8 text-lg text-muted-foreground">{t('book.body')}</p>
        <BookingDemo />
      </section>

      <section className="border-y border-border bg-card">
        <div className="mx-auto grid max-w-6xl gap-8 px-5 py-16 md:grid-cols-[1.2fr_1fr] md:items-end md:py-24">
          <div>
            <h2 className="text-xl font-bold">{t('price.title')}</h2>
            <p className="mt-3 text-6xl font-bold tracking-tight tabular-nums md:text-8xl">
              {t('price.amount')}
              <span className="ml-3 text-xl font-medium tracking-normal">{t('price.unit')}</span>
            </p>
          </div>
          <div className="text-lg leading-relaxed">
            <p>{t('price.included')}</p>
            <p className="mt-2 text-muted-foreground">{t('price.cancel')}</p>
            <Link href="/pricing" className={buttonVariants({ variant: 'outline', size: 'xl', className: 'mt-6' })}>{t('price.link')}</Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-20 md:py-28">
        <h2 className={`${heading} mb-12 md:mb-16`}>{t('flow.title')}</h2>
        <LessonFlow />
      </section>

      <ClosingCta />
      <FooterNav />
    </main>
  )
}
