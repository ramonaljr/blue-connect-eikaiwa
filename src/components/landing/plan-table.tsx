import { useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'
import { buttonVariants } from '@/components/ui/button-variants'
import { cn } from '@/lib/utils'

// The limits here must match src/lib/rate-limit.ts and the Stripe webhook.
const plans = [
  { key: 'free', cta: 'cta', chat: 'chatFree', voice: 'none', lessons: 'none' },
  { key: 'pro', cta: 'ctaPro', chat: 'unlimited', voice: 'voicePro', lessons: 'none' },
  { key: 'premium', cta: 'ctaPremium', chat: 'unlimited', voice: 'unlimited', lessons: 'lessonsPremium' },
] as const

export function PlanTable() {
  const t = useTranslations('pricing')

  return (
    <div className="grid overflow-hidden rounded-[2rem] border border-border bg-card md:grid-cols-3">
      {plans.map((plan) => {
        const recommended = plan.key === 'pro'
        return (
          <section
            key={plan.key}
            className={cn(
              'flex flex-col border-border p-6 not-first:border-t md:p-8 md:not-first:border-t-0 md:not-first:border-l',
              recommended && 'bg-accent text-accent-foreground'
            )}
          >
            <div className="flex items-baseline justify-between gap-3">
              <h3 className="text-xl font-bold">{t(`${plan.key}.name`)}</h3>
              {recommended && <p className="text-sm font-semibold">{t('recommended')}</p>}
            </div>
            <p className="mt-4 text-4xl font-bold tracking-tight tabular-nums lg:text-5xl">
              {t(`${plan.key}.price`)}
              {plan.key !== 'free' && <span className="ml-1 text-base font-medium">{t('monthly')}</span>}
            </p>
            <dl className="mt-7 mb-8 flex flex-col gap-3">
              {(['chat', 'voice', 'lessons'] as const).map((row) => (
                <div key={row} className="flex justify-between gap-4">
                  <dt className={cn(!recommended && 'text-muted-foreground')}>{t(`compare.${row}`)}</dt>
                  <dd className="font-semibold">{t(`compare.${plan[row]}`)}</dd>
                </div>
              ))}
            </dl>
            <Link
              href="/signup"
              className={cn(buttonVariants({ variant: recommended ? 'default' : 'outline', size: 'xl' }), 'mt-auto')}
            >
              {t(plan.cta)}
            </Link>
          </section>
        )
      })}
    </div>
  )
}
