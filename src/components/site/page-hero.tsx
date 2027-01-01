import Image from 'next/image'
import type { StaticImageData } from 'next/image'
import { cn } from '@/lib/utils'
import { Doodle } from './doodle'
import type { DoodleName } from './doodle'
import { Pop } from './motion'
import { Eyebrow } from './tape'

interface PageHeroProps {
  eyebrow: string
  title: string
  body?: string
  photo: StaticImageData
  alt: string
  position?: string
  /** One mark beside the photo and one over its lower corner. */
  doodles: [DoodleName, DoodleName]
  children?: React.ReactNode
}

export function PageHero({ eyebrow, title, body, photo, alt, position = 'object-center', doodles, children }: PageHeroProps) {
  return (
    <section className="site-wrap grid items-center gap-12 pt-28 pb-14 lg:min-h-[52rem] lg:grid-cols-[1.3fr_1fr] lg:gap-16 lg:pt-40 lg:pb-20">
      <div className="flex flex-col items-start gap-5">
        <Eyebrow>{eyebrow}</Eyebrow>
        <h1 className="type-display">{title}</h1>
        {body && <p className="max-w-120 text-muted-foreground">{body}</p>}
        {children}
      </div>
      <div className="relative">
        <Pop from={{ opacity: 0, y: 60, scale: 0.94 }} duration={1.4}>
          <Image
            src={photo}
            alt={alt}
            preload
            sizes="(min-width: 1024px) 480px, 92vw"
            className={cn('aspect-[4/5] max-h-[37rem] w-full rounded-[32px] border-4 border-white object-cover shadow-[0_0_0_1px_var(--border)] max-lg:aspect-[4/3]', position)}
          />
        </Pop>
        <Pop from={{ scale: 0 }} rotate={-8} bounce={0.5} delay={0.5} className="absolute top-6 -left-20 hidden xl:block">
          <Doodle name={doodles[0]} className="size-18" />
        </Pop>
        <Pop from={{ scale: 0 }} rotate={10} bounce={0.5} delay={0.7} className="absolute -right-3 -bottom-6 text-[#e0b800] xl:-right-11">
          <Doodle name={doodles[1]} className="size-18" />
        </Pop>
      </div>
    </section>
  )
}
