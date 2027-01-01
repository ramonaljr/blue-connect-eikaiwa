import { useTranslations } from 'next-intl'
import { CalendarClock, Undo2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { PillLink } from './pill'
import { Eyebrow } from './tape'

const groups = [
  { key: 'ai', rows: ['chatFree', 'chatPro', 'voicePro', 'voicePremium'] },
  { key: 'course', rows: ['foundations', 'daily', 'toeic'] },
  { key: 'tutor', rows: ['single', 'monthly'] },
] as const
const columns = ['what', 'amount', 'when', 'length', 'price', 'plan'] as const

const badge: Record<string, string> = {
  Free: 'border-[#7cc83a] bg-[#dcfbb8] text-[#285c06]',
  Pro: 'border-[#e2c33a] bg-[#fff3a8] text-[#5d4a00]',
  Premium: 'border-[#8fb0f8] bg-[#dbe6ff] text-[#143d9f]',
}
const cells = 'lg:grid lg:grid-cols-[1.45fr_1.1fr_1.15fr_1.1fr_1fr_0.8fr] lg:items-center lg:gap-4'

// What can be used, when, and at which price. The limits must match
// src/lib/rate-limit.ts and src/lib/stripe/config.ts.
export function Timetable({ cta = true }: { cta?: boolean }) {
  const t = useTranslations('site.timetable')
  return (
    <section id="times" className="site-section scroll-mt-16 bg-deep text-white">
      <div className="site-wrap flex flex-col gap-10">
        <div className="flex flex-col gap-4">
          <Eyebrow>{t('eyebrow')}</Eyebrow>
          <h2 className="type-h2">{t('title')}</h2>
          <p className="max-w-137 text-ink-muted">{t('body')}</p>
          <p className="text-sm font-semibold text-ink-muted">{t('note')}</p>
        </div>
        <div className="flex flex-col gap-1">
          <div aria-hidden="true" className={cn('hidden p-5 text-[0.9375rem] font-bold text-white/65', cells)}>
            {columns.map((column, index) => (
              <span key={column} className={index ? 'text-center' : undefined}>{t(`cols.${column}`)}</span>
            ))}
          </div>
          {groups.map((group) => (
            <section key={group.key} className="overflow-hidden rounded-[16px] bg-white text-ink">
              <h3 className="type-card px-5 pt-4 pb-2">{t(`groups.${group.key}`)}</h3>
              <ul>
                {group.rows.map((row) => {
                  const plan = t(`rows.${row}.plan`)
                  return (
                    <li key={row} className="border-t border-border px-5 py-3 text-sm lg:py-2.5">
                      <dl className={cn('grid grid-cols-2 gap-x-4 gap-y-2', cells)}>
                        {columns.map((column, index) => (
                          <div key={column} className={cn(index === 0 && 'max-lg:col-span-2', index > 0 && 'lg:text-center')}>
                            <dt className={cn('text-xs text-muted-foreground lg:sr-only', index === 0 && 'sr-only')}>{t(`cols.${column}`)}</dt>
                            <dd className={cn((index === 0 || column === 'price') && 'font-bold', index === 0 && 'max-lg:text-base')}>
                              {column === 'plan' ? (
                                <span className={cn('inline-block rounded-full border px-3 py-0.5', badge[plan] ?? 'border-border bg-secondary')}>{plan}</span>
                              ) : (
                                t(`rows.${row}.${column}`)
                              )}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    </li>
                  )
                })}
              </ul>
            </section>
          ))}
          <section className="flex flex-col gap-4 rounded-[16px] bg-white p-5 text-ink lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h3 className="type-card">{t('privateTitle')}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{t('privateBody')}</p>
            </div>
            <ul className="flex flex-wrap gap-x-8 gap-y-2 text-sm">
              <li className="flex items-center gap-3"><CalendarClock className="size-5 text-primary" aria-hidden="true" />{t('privateFact1')}</li>
              <li className="flex items-center gap-3"><Undo2 className="size-5 text-primary" aria-hidden="true" />{t('privateFact2')}</li>
            </ul>
          </section>
        </div>
        {cta && <PillLink href="/pricing" className="mx-auto">{t('cta')}</PillLink>}
      </div>
    </section>
  )
}
