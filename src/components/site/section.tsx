import { cn } from '@/lib/utils'
import { Eyebrow } from './tape'

interface SectionHeadProps {
  eyebrow: string
  title: React.ReactNode
  body?: string
  /** split puts the text at the far right on wide screens */
  layout?: 'split' | 'stack' | 'center'
  onDark?: boolean
  className?: string
}

export function SectionHead({ eyebrow, title, body, layout = 'split', onDark, className }: SectionHeadProps) {
  return (
    <div
      className={cn(
        'flex flex-col gap-4',
        layout === 'split' && 'lg:flex-row lg:items-end lg:justify-between lg:gap-16',
        layout === 'center' && 'items-center text-center',
        className
      )}
    >
      <div className={cn('flex flex-col gap-4', layout === 'center' && 'items-center')}>
        <Eyebrow>{eyebrow}</Eyebrow>
        <h2 className={cn('type-h2 max-w-[42rem]', onDark && 'text-white')}>{title}</h2>
      </div>
      {body && (
        <p
          className={cn(
            onDark ? 'text-ink-muted' : 'text-muted-foreground',
            layout === 'split' ? 'max-w-xl lg:w-95 lg:shrink-0' : 'max-w-xl'
          )}
        >
          {body}
        </p>
      )}
    </div>
  )
}
