import { useTranslations } from 'next-intl'
import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'

const days = [
  { key: 'mon', done: true },
  { key: 'tue', done: true },
  { key: 'wed', done: false },
  { key: 'thu', done: true },
  { key: 'fri', done: true },
  { key: 'sat', done: true },
  { key: 'sun', done: false },
] as const

const skills = [
  { key: 'grammar', value: 68 },
  { key: 'vocabulary', value: 74 },
  { key: 'listening', value: 61 },
  { key: 'pronunciation', value: 47 },
  { key: 'fluency', value: 55 },
] as const

export function ProgressPreview() {
  const t = useTranslations('landing.progress')

  return (
    <figure className="rounded-[2rem] border border-border bg-card p-6 md:p-10">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h3 className="text-xl font-bold">{t('week')}</h3>
        <p className="text-lg font-semibold tabular-nums">{t('weekSummary')}</p>
      </div>
      <ol className="mt-6 grid grid-cols-7">
        {days.map(({ key, done }, i) => (
          <li key={key} className="relative flex flex-col items-center gap-2">
            {i > 0 && (
              <span
                aria-hidden="true"
                className={cn('absolute top-[1.125rem] right-1/2 h-1 w-full md:top-6', done && days[i - 1].done ? 'bg-primary' : 'bg-border')}
              />
            )}
            <span
              className={cn(
                'relative z-10 flex size-10 items-center justify-center rounded-full border-[3px] md:size-13',
                done ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card'
              )}
            >
              {done && <Check className="size-5" strokeWidth={3} aria-hidden="true" />}
              <span className="sr-only">{done ? t('practised') : t('rest')}</span>
            </span>
            <span className="text-sm text-muted-foreground">{t(`days.${key}`)}</span>
          </li>
        ))}
      </ol>

      <h3 className="mt-12 text-xl font-bold">{t('skillsTitle')}</h3>
      <dl className="mt-5 flex flex-col gap-4">
        {skills.map(({ key, value }) => (
          <div key={key} className="grid grid-cols-[6.5rem_1fr_2.5rem] items-center gap-4 md:grid-cols-[8rem_1fr_3rem]">
            <dt>{t(`skills.${key}`)}</dt>
            <dd className="contents">
              <span aria-hidden="true" className="h-2.5 rounded-full bg-muted">
                <span className="block h-full rounded-full bg-primary" style={{ width: `${value}%` }} />
              </span>
              <span className="text-right font-semibold tabular-nums">{value}</span>
            </dd>
          </div>
        ))}
      </dl>
      <figcaption className="mt-6 text-sm text-muted-foreground">{t('example')}</figcaption>
    </figure>
  )
}
