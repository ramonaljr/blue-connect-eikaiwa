import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { MessageCircle, BookOpen } from 'lucide-react'
import call from '@/assets/site/call.webp'
import hotel from '@/assets/site/hotel.webp'
import izakaya from '@/assets/site/izakaya.webp'
import office from '@/assets/site/office.webp'
import station from '@/assets/site/station.webp'
import { Link } from '@/i18n/navigation'
import { Carousel } from '../carousel'
import { Doodle } from '../doodle'
import { Pop } from '../motion'
import { SpeakButton } from '../speak-button'
import { Eyebrow } from '../tape'

const items = [
  { key: 'hotel', photo: hotel, position: 'object-center' },
  { key: 'office', photo: office, position: 'object-[40%_40%]' },
  { key: 'call', photo: call, position: 'object-[50%_35%]' },
  { key: 'station', photo: station, position: 'object-[50%_40%]' },
  { key: 'izakaya', photo: izakaya, position: 'object-[50%_65%]' },
] as const

const small = 'flex min-h-11 items-center gap-2.5 rounded-full bg-white py-2 pr-5 pl-4 text-[0.9375rem] font-bold text-ink outline-none transition-colors hover:bg-secondary focus-visible:ring-3 focus-visible:ring-ring'

export function Phrases() {
  const t = useTranslations('site.phrases')
  const tc = useTranslations('site.common')
  return (
    <section className="site-section flex flex-col gap-10 bg-ink text-white">
      <div className="site-wrap flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex max-w-138 flex-col gap-4">
          <Eyebrow>{t('eyebrow')}</Eyebrow>
          <h2 className="type-h2">{t('title')}</h2>
          <p className="text-ink-muted">{t('body')}</p>
        </div>
        <div className="relative flex flex-wrap gap-3">
          <Pop inView from={{ opacity: 0, scale: 0 }} rotate={5} bounce={0.5} className="absolute -top-14 right-0 hidden text-white/90 lg:block">
            <Doodle name="burst" className="size-13" />
          </Pop>
          <Link href="/courses/ai-chat" className={small}><MessageCircle className="size-5 text-primary" aria-hidden="true" />{t('practice')}</Link>
          <Link href="/courses" className={small}><BookOpen className="size-5 text-primary" aria-hidden="true" />{t('learn')}</Link>
        </div>
      </div>
      <Pop inView amount={0.1} from={{ opacity: 0, y: 50, scale: 0.9 }} duration={1} bounce={0.2}>
        <Carousel
          onDark
          label={t('title')}
          previous={tc('previous')}
          next={tc('next')}
          itemClassName="w-[min(84vw,42.5rem)]"
          items={items.map(({ key, photo, position }) => ({
            key,
            node: (
              <article>
                <div className="relative aspect-[4/3] overflow-hidden rounded-[20px] sm:aspect-[680/400]">
                  <Image src={photo} alt={t(`items.${key}.photo`)} fill sizes="(min-width: 800px) 680px, 84vw" className={`object-cover ${position}`} />
                  <SpeakButton look="play" text={t(`items.${key}.en`)} className="absolute inset-0 m-auto size-16" />
                </div>
                <h3 lang="en" className="type-lead mt-4">{t(`items.${key}.en`)}</h3>
                <p className="mt-1.5 text-white/85"><span lang="ja">{t(`items.${key}.ja`)}</span> · {t(`items.${key}.where`)}</p>
              </article>
            ),
          }))}
        />
      </Pop>
    </section>
  )
}
