import { cn } from '@/lib/utils'

// Two speech bubbles joined by one line: thought on the left, speech on the right.
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 44 28" fill="none" aria-hidden="true" className={cn('h-7 w-auto', className)}>
      <path
        d="M10 3.5a8.5 8.5 0 0 0-6.4 14.1L3 23l5.3-2.7A8.5 8.5 0 1 0 10 3.5Z"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path d="M34 2a10 10 0 0 1 7.6 16.5L42.5 25l-6.4-3.2A10 10 0 1 1 34 2Z" className="fill-primary" />
      <path d="M18 12h8" className="stroke-primary" strokeWidth="3.5" />
    </svg>
  )
}

export function Logo({ className, markClassName }: { className?: string; markClassName?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5 text-foreground', className)}>
      <LogoMark className={markClassName} />
      <span className="text-[1.0625rem] leading-none font-bold tracking-tight">Blue Connect</span>
    </span>
  )
}
