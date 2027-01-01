import { getTranslations, setRequestLocale } from 'next-intl/server'
import { Doodle } from '@/components/site/doodle'
import { Faq } from '@/components/site/faq'
import { FinalCta } from '@/components/site/final-cta'
import { Pop } from '@/components/site/motion'
import { PlanCards } from '@/components/site/plan-cards'
import { SectionHead } from '@/components/site/section'
import { Eyebrow } from '@/components/site/tape'
import { Timetable } from '@/components/site/timetable'
import { siteMetadata } from '@/lib/site-metadata'
import { CREDIT_PRODUCTS } from '@/lib/stripe/config'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props) {
  return siteMetadata((await params).locale, 'pricing')
}

const extras = [
  { key: 'lesson', price: CREDIT_PRODUCTS.lesson_certified.price },
  { key: 'voice', price: CREDIT_PRODUCTS.ai_voice_10.price },
] as const

export default async function PricingPage({ params }: Props) {
  setRequestLocale((await params).locale)
  const t = await getTranslations('pricing')
  const ts = await getTranslations('site.pricingPage')
  return (
    <>
      <section className="site-wrap relative flex flex-col gap-10 pt-32 pb-14 lg:pt-42 lg:pb-24">
        <div className="flex flex-col items-start gap-5">
          <Eyebrow>{ts('eyebrow')}</Eyebrow>
          <h1 className="type-display">{t('title')}</h1>
          <p className="max-w-120 text-muted-foreground">{t('heroSubtitle')}</p>
        </div>
        <Pop from={{ scale: 0 }} rotate={12} bounce={0.5} delay={0.4} className="absolute top-46 right-[18%] hidden text-[#e0b800] lg:block">
          <Doodle name="crown" className="size-26" />
        </Pop>
        <PlanCards />
        <p className="text-sm text-muted-foreground">{t('trustLine')}</p>
      </section>
      <Timetable cta={false} />
      <section className="site-section bg-muted">
        <div className="site-wrap flex flex-col gap-10">
          <SectionHead eyebrow={ts('extrasEyebrow')} title={t('extras.title')} body={t('extras.body')} />
          <dl className="grid gap-4 md:grid-cols-2">
            {extras.map(({ key, price }) => (
              <div key={key} className="flex items-end justify-between gap-6 rounded-[20px] border-2 border-border bg-white p-7">
                <dt>
                  <span className="type-card block">{t(`extras.${key}`)}</span>
                  <span className="text-muted-foreground">{t(`extras.${key}Unit`)}</span>
                </dt>
                <dd className="type-h2 tabular-nums">¥{price.toLocaleString('ja-JP')}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
      <Faq
        name="pricing-faq"
        eyebrow={ts('faqEyebrow')}
        title={t('faq.title')}
        body={ts('faqBody')}
        items={(['1', '2', '3', '4'] as const).map((n) => ({ q: t(`faq.q${n}`), a: t(`faq.a${n}`) }))}
      />
      <FinalCta />
    </>
  )
}
