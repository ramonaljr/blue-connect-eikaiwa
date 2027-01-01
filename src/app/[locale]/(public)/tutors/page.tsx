import { getTranslations, setRequestLocale } from 'next-intl/server'
import tutor from '@/assets/site/tutor.webp'
import { BookingDemo } from '@/components/site/booking-demo'
import { Faq } from '@/components/site/faq'
import { FinalCta } from '@/components/site/final-cta'
import { LessonSteps } from '@/components/site/lesson-steps'
import { PageHero } from '@/components/site/page-hero'
import { PillLink } from '@/components/site/pill'
import { SectionHead } from '@/components/site/section'
import { Eyebrow } from '@/components/site/tape'
import { siteMetadata } from '@/lib/site-metadata'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props) {
  return siteMetadata((await params).locale, 'tutors')
}

export default async function TutorsPage({ params }: Props) {
  setRequestLocale((await params).locale)
  const t = await getTranslations('tutorsPage')
  const ts = await getTranslations('site')
  return (
    <>
      <PageHero eyebrow={ts('tutorsPage.eyebrow')} title={t('title')} body={t('subtitle')} photo={tutor} alt={ts('tutorsPage.photo')} position="object-[50%_30%]" doodles={['conversation', 'star']}>
        <PillLink href="/signup">{t('cta')}</PillLink>
      </PageHero>
      <section className="site-section bg-muted">
        <div className="site-wrap flex flex-col gap-10">
          <SectionHead eyebrow={ts('tutorsPage.bookEyebrow')} title={t('book.title')} body={t('book.body')} />
          <BookingDemo />
        </div>
      </section>
      <LessonSteps />
      <section className="site-section bg-deep text-white">
        <div className="site-wrap grid gap-10 md:grid-cols-[1.2fr_1fr] md:items-end">
          <div className="flex flex-col gap-4">
            <Eyebrow>{ts('tutorsPage.priceEyebrow')}</Eyebrow>
            <h2 className="type-card">{t('price.title')}</h2>
            <p className="text-6xl leading-none font-extrabold tracking-[-0.04em] tabular-nums md:text-8xl">
              {t('price.amount')}
              <span className="ml-3 text-xl font-semibold tracking-normal">{t('price.unit')}</span>
            </p>
          </div>
          <div className="flex flex-col items-start gap-3">
            <p>{t('price.included')}</p>
            <p className="text-ink-muted">{t('price.cancel')}</p>
            <PillLink href="/pricing" tone="light" className="mt-3">{t('price.link')}</PillLink>
          </div>
        </div>
      </section>
      <Faq
        name="tutor-faq"
        eyebrow={ts('detail.faq.eyebrow')}
        title={ts('detail.faq.title')}
        body={ts('detail.faq.body')}
        items={(['1', '2', '3'] as const).map((n) => ({ q: ts(`program.tutor.faq.${n}.q`), a: ts(`program.tutor.faq.${n}.a`) }))}
      />
      <FinalCta />
    </>
  )
}
