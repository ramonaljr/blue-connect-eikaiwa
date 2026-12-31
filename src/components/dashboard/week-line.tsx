import { useTranslations } from 'next-intl'
import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface PracticeDay {
  label: string
  done: boolean
}

// Oldest first; the last day is today.
export function WeekLine({ days }: { days: PracticeDay[] }) {
  const t = useTranslations('home.week')

  return (
    <ol className="grid grid-cols-7">
      {days.map(({ label, done }, i) => {
        const today = i === days.length - 1
        return (
          <li key={label} className="relative flex flex-col items-center gap-2">
            {i > 0 && (
              <span aria-hidden="true" className={cn('absolute top-4 right-1/2 h-1 w-full', done && days[i - 1].done ? 'bg-primary' : 'bg-border')} />
            )}
            <span
              className={cn(
                'relative z-10 flex size-9 items-center justify-center rounded-full border-[3px]',
                done ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card',
                today && !done && 'border-dashed border-primary'
              )}
            >
              {done && <Check className="size-4" strokeWidth={3} aria-hidden="true" />}
              <span className="sr-only">{t(done ? 'practised' : 'rest')}</span>
            </span>
            <span className={cn('text-sm', today ? 'font-semibold' : 'text-muted-foreground')}>{today ? t('today') : label}</span>
          </li>
        )
      })}
    </ol>
  )
}
