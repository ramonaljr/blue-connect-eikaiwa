import { ArrowUpRight } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import { cn } from '@/lib/utils'

const tones = {
  primary: ['bg-primary text-white hover:bg-[#1c49cb]', 'bg-white text-ink'],
  dark: ['bg-ink text-white hover:bg-[#262c40]', 'bg-white text-ink'],
  light: ['bg-white text-ink ring-1 ring-ink/10 hover:bg-secondary', 'bg-ink text-white'],
  outline: ['text-current ring-1 ring-current/60 hover:bg-current/10', 'bg-white text-ink'],
  outlineDark: ['bg-white text-ink ring-1 ring-ink/70 hover:bg-secondary', 'bg-ink text-white'],
} as const

export type PillTone = keyof typeof tones

export const pillClass =
  'group/pill inline-flex min-h-13 w-fit items-center gap-3 rounded-full py-3 pr-3 pl-5 text-[0.9375rem] leading-tight font-bold outline-none transition-[background-color,color,transform,box-shadow] duration-200 ease-out active:scale-[0.98] focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-2 motion-reduce:transition-none'

export function pillTone(tone: PillTone) {
  return tones[tone][0]
}

// The arrow leaves through the top right while a second one follows it in.
export function PillArrow({ tone }: { tone: PillTone }) {
  const arrow = 'absolute inset-0 m-auto size-4 transition-transform duration-300 ease-out motion-reduce:transition-none'
  return (
    <span aria-hidden="true" className={cn('relative size-7 shrink-0 overflow-hidden rounded-full', tones[tone][1])}>
      <ArrowUpRight className={cn(arrow, 'group-hover/pill:translate-x-6 group-hover/pill:-translate-y-6')} />
      <ArrowUpRight className={cn(arrow, '-translate-x-6 translate-y-6 group-hover/pill:translate-x-0 group-hover/pill:translate-y-0')} />
    </span>
  )
}

interface PillLinkProps {
  href: React.ComponentProps<typeof Link>['href']
  tone?: PillTone
  className?: string
  children: React.ReactNode
}

export function PillLink({ href, tone = 'primary', className, children }: PillLinkProps) {
  return (
    <Link href={href} className={cn(pillClass, pillTone(tone), className)}>
      {children}
      <PillArrow tone={tone} />
    </Link>
  )
}
