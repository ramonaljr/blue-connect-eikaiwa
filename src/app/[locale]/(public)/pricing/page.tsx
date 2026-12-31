import { useTranslations } from 'next-intl'
import { ClosingCta } from '@/components/landing/closing-cta'
import { FaqList } from '@/components/landing/faq-list'
import { FooterNav } from '@/components/landing/footer-nav'
import { PlanTable } from '@/components/landing/plan-table'
import { CREDIT_PRODUCTS } from '@/lib/stripe/config'

const extras = [
  { key: 'lesson', price: CREDIT_PRODUCTS.lesson_certified.price },
  { key: 'voice', price: CREDIT_PRODUCTS.ai_voice_10.price },
] as const

export default function PricingPage() {
  const t = useTranslations('pricing')

  return (
    <main>
      <section className="mx-auto max-w-6xl px-5 pt-12 pb-20 md:pt-20 md:pb-28">
        <h1 className="text-4xl leading-tight font-extrabold tracking-tight md:text-6xl">{t('title')}</h1>
        <p className="mt-4 mb-10 max-w-xl text-lg leading-relaxed text-muted-foreground md:mb-14">{t('heroSubtitle')}</p>
        <PlanTable />
        <p className="mt-5 text-muted-foreground">{t('trustLine')}</p>
      </section>

      <section className="border-y border-border bg-card">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 md:py-24 lg:grid-cols-[1fr_1.3fr] lg:gap-16">
          <div>
            <h2 className="text-3xl leading-tight font-bold tracking-tight md:text-4xl">{t('extras.title')}</h2>
            <p className="mt-4 max-w-md text-lg leading-relaxed text-muted-foreground">{t('extras.body')}</p>
          </div>
          <dl className="divide-y divide-border">
            {extras.map(({ key, price }) => (
              <div key={key} className="flex items-baseline justify-between gap-6 py-5">
                <dt>
                  <span className="text-lg font-semibold">{t(`extras.${key}`)}</span>
                  <span className="block text-muted-foreground">{t(`extras.${key}Unit`)}</span>
                </dt>
                <dd className="text-2xl font-bold tabular-nums md:text-3xl">¥{price.toLocaleString('ja-JP')}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-10 px-5 py-20 md:py-28 lg:grid-cols-[1fr_2fr]">
        <h2 className="text-3xl leading-tight font-bold tracking-tight md:text-4xl">{t('faq.title')}</h2>
        <FaqList
          name="pricing-faq"
          items={(['1', '2', '3', '4'] as const).map((n) => ({ question: t(`faq.q${n}`), answer: t(`faq.a${n}`) }))}
        />
      </section>

      <ClosingCta />
      <FooterNav />
    </main>
  )
}
