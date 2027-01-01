import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { LoaderCircle } from 'lucide-react'
import freeze from '@/assets/art/pain-2.webp'
import zero from '@/assets/art/pain-1.webp'
import mistakes from '@/assets/art/pain-3.webp'
import score from '@/assets/art/pain-4.webp'
import travel from '@/assets/art/pain-5.webp'
import age from '@/assets/art/pain-6.webp'
import work from '@/assets/art/pain-7.webp'
import photo from '@/assets/site/pain.webp'
import { cn } from '@/lib/utils'
import { Doodle } from '../doodle'
import { Parallax, Pop } from '../motion'
import { SectionHead } from '../section'

const cards = [
  { key: 'zero', art: zero, tint: 'bg-[#dfe8fd]' },
  { key: 'freeze', art: freeze, tint: 'bg-[#ecf2fe]' },
  { key: 'mistakes', art: mistakes },
  { key: 'score', art: score },
  { key: 'travel', art: travel },
  { key: 'age', art: age },
  { key: 'work', art: work },
] as const

export function PainPoints() {
  const t = useTranslations('site.pain')
  return (
    <section className="site-section">
      <div className="site-wrap flex flex-col gap-10">
        <SectionHead eyebrow={t('eyebrow')} title={t('title')} body={t('body')} />
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <li className="relative min-h-80 overflow-hidden rounded-[20px]">
            <Parallax y={20} className="absolute inset-0">
              <Image src={photo} alt={t('photo')} fill sizes="(min-width: 1024px) 370px, (min-width: 640px) 50vw, 100vw" className="object-cover object-[72%_50%]" />
            </Parallax>
            <span className="absolute right-4 bottom-4 flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-sm">
              <LoaderCircle className="site-spin size-4 text-primary" aria-hidden="true" />
              {t('pause')}
            </span>
          </li>
          {cards.map((card) => (
            <li
              key={card.key}
              className={cn('flex min-h-80 flex-col rounded-[20px] border border-border p-6 shadow-[inset_0_0_0_4px_rgb(255_255_255/0.6)]', 'tint' in card ? card.tint : 'bg-muted')}
            >
              <Pop inView from={{ opacity: 0, x: 28, y: 28, scale: 0.7, rotate: -6 }} className="mx-auto w-37">
                <Image src={card.art} alt="" sizes="148px" className="h-auto w-full" />
              </Pop>
              <h3 className="type-card mt-3">{t(`cards.${card.key}.title`)}</h3>
              <p className="mt-2 text-muted-foreground">{t(`cards.${card.key}.body`)}</p>
            </li>
          ))}
          <li className="flex min-h-64 items-center gap-4 rounded-[16px] bg-secondary p-6">
            <Pop inView from={{ opacity: 0, scale: 0 }} rotate={106} bounce={0.5} className="shrink-0 text-primary">
              <Doodle name="curvedArrow" className="size-16" />
            </Pop>
            <div>
              <Doodle name="quote" className="size-10 text-primary" />
              <p className="mt-2 leading-normal font-bold">{t('quote1')} {t('quote2')}</p>
            </div>
          </li>
        </ul>
      </div>
    </section>
  )
}
