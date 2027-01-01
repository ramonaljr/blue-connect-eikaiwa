import Image from 'next/image'
import strip from '@/assets/art/tape-b.webp'
import wedge from '@/assets/art/tape-a.webp'
import { cn } from '@/lib/utils'

export function Eyebrow({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={cn('type-tag relative isolate w-fit px-2 py-[5px] text-[#141826]', className)}>
      <Image src={strip} alt="" sizes="300px" className="absolute inset-0 -z-10 size-full object-cover" />
      {children}
    </p>
  )
}

// The brushed tape behind the last words of a headline.
export function Highlight({ children }: { children: React.ReactNode }) {
  return (
    <span className="relative isolate inline-block">
      <Image
        src={strip}
        alt=""
        sizes="400px"
        className="absolute -inset-x-1.5 top-[-22%] -z-10 h-[140%] w-[calc(100%+0.75rem)] max-w-none object-fill opacity-35"
      />
      {children}
    </span>
  )
}

export function Tape({ shape = 'strip', className }: { shape?: 'strip' | 'wedge'; className?: string }) {
  return (
    <Image src={shape === 'strip' ? strip : wedge} alt="" sizes="160px" className={cn('pointer-events-none absolute h-auto w-24', className)} />
  )
}
