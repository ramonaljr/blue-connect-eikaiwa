import { useTranslations } from 'next-intl'
import { programFacts, type ProgramKey } from '@/content/programs'
import { cn } from '@/lib/utils'
import { Doodle } from './doodle'

export function ProgramFacts({ program, className }: { program: ProgramKey; className?: string }) {
  const t = useTranslations('site.programs')
  return (
    <dl className={cn('grid grid-cols-2 gap-x-4 gap-y-4', className)}>
      {programFacts.map(({ key, doodle }) => (
        <div key={key} className="flex items-start gap-2.5">
          <Doodle name={doodle} className="-mt-0.5 size-9 text-primary max-sm:size-8" />
          <div className="min-w-0 text-sm">
            <dt className="text-muted-foreground">{t(`facts.${key}`)}</dt>
            <dd className="leading-snug font-medium">{t(`items.${program}.${key}`)}</dd>
          </div>
        </div>
      ))}
    </dl>
  )
}
