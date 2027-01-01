import { useTranslations } from 'next-intl'
import { cn } from '@/lib/utils'
import { Pop } from './motion'
import { PillLink } from './pill'

// The limits here must match src/lib/rate-limit.ts and the Stripe webhook.
const plans = [
  { key: 'free', cta: 'cta', chat: 'chatFree', voice: 'none', lessons: 'none' },
  { key: 'pro', cta: 'ctaPro', chat: 'unlimited', voice: 'voicePro', lessons: 'none' },
  { key: 'premium', cta: 'ctaPremium', chat: 'unlimited', voice: 'unlimited', lessons: 'lessonsPremium' },
] as const

export function PlanCards() {
  const t = useTranslations('pricing')
  return (
    <ul className="grid gap-4 md:grid-cols-3">
      {plans.map((plan, index) => {
        const dark = plan.key === 'pro'
        return (
          <li key={plan.key}>
            <Pop
              inView
              amount={0.2}
              from={{ opacity: 0, y: 50, scale: 0.9 }}
              delay={index * 0.12}
              className={cn('flex h-full flex-col rounded-[20px] p-6 lg:p-8', dark ? 'border-4 border-white bg-ink text-white ring-2 ring-ink' : 'border-2 border-border bg-muted')}
            >
              <div className="flex min-h-8 items-center justify-between gap-3">
                <h2 className="type-h3">{t(`${plan.key}.name`)}</h2>
                {dark && <p className="type-tag rounded-full bg-tape px-3 py-1.5 text-ink">{t('recommended')}</p>}
              </div>
              <p className="type-h2 mt-5 tabular-nums">
                {t(`${plan.key}.price`)}
                {plan.key !== 'free' && <span className="ml-1 text-base font-semibold tracking-normal">{t('monthly')}</span>}
              </p>
              <dl className="mt-8 mb-10">
                {(['chat', 'voice', 'lessons'] as const).map((row) => (
                  <div key={row} className={cn('flex justify-between gap-4 border-t py-3', dark ? 'border-white/20' : 'border-border')}>
                    <dt className={dark ? 'text-ink-muted' : 'text-muted-foreground'}>{t(`compare.${row}`)}</dt>
                    <dd className="font-bold">{t(`compare.${plan[row]}`)}</dd>
                  </div>
                ))}
              </dl>
              <PillLink href="/signup" tone={dark ? 'primary' : plan.key === 'premium' ? 'dark' : 'outlineDark'} className="mt-auto">{t(plan.cta)}</PillLink>
            </Pop>
          </li>
        )
      })}
    </ul>
  )
}
