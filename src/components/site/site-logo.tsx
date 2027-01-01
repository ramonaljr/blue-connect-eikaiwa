import { LogoMark } from '@/components/brand/logo'
import { cn } from '@/lib/utils'

export function SiteLogo({ className }: { className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2 whitespace-nowrap', className)}>
      <LogoMark className="h-6" />
      <span className="text-[1.375rem] leading-none font-bold tracking-[-0.03em]">Blue Connect</span>
    </span>
  )
}
