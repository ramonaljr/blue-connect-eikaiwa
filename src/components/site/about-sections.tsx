import Image from 'next/image'
import { useTranslations } from 'next-intl'
import teach1 from '@/assets/art/teach-1.webp'
import teach2 from '@/assets/art/teach-2.webp'
import teach3 from '@/assets/art/teach-3.webp'
import teach4 from '@/assets/art/teach-4.webp'
import teach5 from '@/assets/art/teach-5.webp'
import asakusa from '@/assets/site/asakusa.webp'
import friends from '@/assets/site/friends.webp'
import pagoda from '@/assets/site/pagoda.webp'
import street from '@/assets/site/street.webp'
import village from '@/assets/site/village.webp'
import { cn } from '@/lib/utils'
import { Doodle } from './doodle'
import { Parallax, Pop } from './motion'
import { PillLink } from './pill'
import { SectionHead } from './section'
import { Eyebrow } from './tape'

const three = ['1', '2', '3'] as const

export function AboutFacts() {
  const t = useTranslations('site.aboutPage')
  return (
    <section className="site-section">
      <div className="site-wrap flex flex-col gap-10">
        <div className="flex flex-col gap-4">
          <Eyebrow>{t('facts.eyebrow')}</Eyebrow>
          <h2 className="type-h2">{t('facts.title')}</h2>
        </div>
        <div>
          <h3 className="type-h3 flex items-center gap-3"><Doodle name="spiral" className="size-10 text-primary" />{t('facts.head')}</h3>
          <dl className="mt-6 grid gap-8 md:grid-cols-3">
            {three.map((n) => (
              <div key={n} className="border-t-[3px] border-primary pt-5">
                <dt className="type-tag">{t(`facts.items.${n}.label`)}</dt>
                <dd>
                  <span className="type-h2 mt-3 block text-primary">{t(`facts.items.${n}.value`)}</span>
                  <span className="mt-3 block text-sm text-muted-foreground">{t(`facts.items.${n}.body`)}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
        <div>
          <h3 className="type-h3 flex items-center gap-3"><Doodle name="qualifications" className="size-10 text-primary" />{t('beliefs.head')}</h3>
          <ul className="mt-6 grid gap-4 md:grid-cols-3">
            {three.map((n, index) => (
              <li key={n} className={cn('min-h-44 rounded-[20px] p-7', index === 0 ? 'border-4 border-white bg-ink text-white ring-2 ring-ink' : 'border-2 border-border bg-muted')}>
                <p className="type-tag">{t(`beliefs.items.${n}.tag`)}</p>
                <h4 className="type-h3 mt-3">{t(`beliefs.items.${n}.title`)}</h4>
                <p className={cn('mt-2 text-sm', index === 0 ? 'text-ink-muted' : 'text-muted-foreground')}>{t(`beliefs.items.${n}.body`)}</p>
              </li>
            ))}
          </ul>
          <p className="mx-auto mt-6 max-w-130 text-sm text-muted-foreground">{t('beliefs.note')}</p>
        </div>
      </div>
    </section>
  )
}

export function AboutStory() {
  const t = useTranslations('site.aboutPage.story')
  return (
    <section className="site-section bg-muted">
      <div className="site-wrap grid gap-10 lg:grid-cols-[28rem_1fr] lg:items-center lg:gap-16">
        <div className="relative aspect-[4/5] overflow-hidden rounded-[32px] border-4 border-white max-lg:aspect-[4/3]">
          <Parallax y={26} className="absolute inset-0">
            <Image src={friends} alt={t('photo')} fill sizes="(min-width: 1024px) 450px, 92vw" className="object-cover" />
          </Parallax>
        </div>
        <div className="flex flex-col gap-6">
          <Eyebrow>{t('eyebrow')}</Eyebrow>
          <h2 className="type-h2">{t('title')}</h2>
          <p>{t('p1')}</p>
          <p>{t('p2')}</p>
          <p>{t('p3')}</p>
          <div className="flex items-center gap-4 rounded-[16px] bg-[#dfe8fa] p-6">
            <Doodle name="quote" className="size-9 text-primary" />
            <p className="type-card">{t('quote')}</p>
          </div>
        </div>
      </div>
    </section>
  )
}

const orbit = [
  { n: '1', art: teach1, place: 'lg:top-0 lg:left-[31%]' },
  { n: '2', art: teach2, place: 'lg:top-36 lg:left-[64%]' },
  { n: '3', art: teach3, place: 'lg:top-[34.5rem] lg:left-[60.5%]' },
  { n: '4', art: teach4, place: 'lg:top-[39.5rem] lg:left-[25%]' },
  { n: '5', art: teach5, place: 'lg:top-72 lg:left-[7%]' },
] as const

export function AboutHow() {
  const t = useTranslations('site.aboutPage.how')
  return (
    <section className="site-section">
      <div className="site-wrap flex flex-col gap-12">
        <SectionHead eyebrow={t('eyebrow')} title={t('title')} body={t('body')} />
        <div className="relative lg:h-[57rem]">
          <svg aria-hidden="true" viewBox="0 0 1120 912" fill="none" className="absolute inset-0 hidden size-full lg:block">
            <circle cx="560" cy="452" r="330" className="stroke-primary/25" strokeWidth="1.5" />
            {[[480, 120], [850, 280], [812, 690], [415, 770], [212, 420]].map(([x, y]) => (
              <path key={x} d={`M560 452L${x} ${y}`} className="stroke-primary/25" strokeWidth="1.5" />
            ))}
          </svg>
          <div className="relative mx-auto mb-6 flex size-50 flex-col items-center justify-center rounded-full border-2 border-primary bg-white p-4 text-center text-primary lg:absolute lg:top-[452px] lg:left-1/2 lg:mb-0 lg:-translate-1/2">
            <p className="font-bold">{t('centerTitle')}</p>
            <p className="mt-1 text-sm">{t('centerBody')}</p>
          </div>
          <ol className="flex flex-col gap-4 border-l-2 border-primary/25 pl-5 sm:mx-auto sm:max-w-110 lg:static lg:mx-0 lg:block lg:max-w-none lg:border-0 lg:pl-0">
            {orbit.map(({ n, art, place }, index) => (
              <li key={n} className={cn('lg:absolute lg:w-68', place)}>
                <Pop inView amount={0.4} from={{ opacity: 0, scale: 0.7, y: 40 }} delay={index * 0.08} className="rounded-[20px] border-2 border-primary/50 bg-white p-5 shadow-[0_8px_30px_rgb(20_40_100/0.08)]">
                  <Image src={art} alt="" sizes="100px" className="size-25" />
                  <h3 className="type-card mt-2">{t(`items.${n}.title`)}</h3>
                  <p className="mt-1.5 text-sm text-muted-foreground">{t(`items.${n}.body`)}</p>
                </Pop>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}

const groups = [
  { n: '1', doodle: 'conversation' },
  { n: '2', doodle: 'professionals' },
  { n: '3', doodle: 'travelers' },
  { n: '4', doodle: 'nativeSpeaking' },
  { n: '5', doodle: 'examStudents' },
  { n: '6', doodle: 'completeBeginners' },
] as const

export function AboutWho() {
  const t = useTranslations('site')
  return (
    <section className="site-section">
      <div className="site-wrap flex flex-col gap-10">
        <SectionHead eyebrow={t('aboutPage.who.eyebrow')} title={t('aboutPage.who.title')} body={t('aboutPage.who.body')} />
        <div className="grid gap-12 lg:grid-cols-[26rem_1fr]">
          <div className="flex flex-col items-start gap-4 self-start rounded-[20px] border-2 border-border bg-muted p-7 lg:sticky lg:top-28">
            <h3 className="type-h3">{t('aboutPage.who.cardTitle')}</h3>
            <p>{t('aboutPage.who.cardBody')}</p>
            <PillLink href="/signup">{t('common.start')}</PillLink>
          </div>
          <ul className="grid gap-x-8 gap-y-12 sm:grid-cols-2">
            {groups.map(({ n, doodle }, index) => (
              <li key={n} className={cn(index % 2 === 0 ? 'lg:translate-y-14' : '')}>
                <h3 className="type-h3">{t(`aboutPage.who.items.${n}.title`)}</h3>
                <p className="mt-2 text-sm">{t(`aboutPage.who.items.${n}.body`)}</p>
                <Pop inView from={{ opacity: 0, scale: 0 }} bounce={0.5} className="mt-4 text-primary">
                  <Doodle name={doodle} className="size-18" />
                </Pop>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

const gallery = [
  { n: '1', photo: pagoda, tilt: 4, place: 'md:col-start-1 md:row-span-2 md:mt-24', frame: 'aspect-[4/3.4]' },
  { n: '2', photo: asakusa, tilt: -5, place: 'md:col-start-2', frame: 'aspect-[4/2.9]' },
  { n: '3', photo: street, tilt: 5, place: 'md:col-start-2', frame: 'aspect-[4/3.2]' },
  { n: '4', photo: village, tilt: -3, place: 'md:col-start-1 md:-mt-36 md:w-[72%] md:justify-self-end', frame: 'aspect-[4/3]' },
] as const

export function AboutGallery() {
  const t = useTranslations('site.aboutPage.gallery')
  return (
    <section className="site-section overflow-x-clip bg-muted">
      <div className="site-wrap flex flex-col gap-10">
        <div className="flex flex-col gap-4">
          <Eyebrow>{t('eyebrow')}</Eyebrow>
          <h2 className="type-h2 max-w-[46rem]">{t('title')}</h2>
        </div>
        <div className="flex items-start gap-6 lg:pl-16">
          <p className="max-w-110 font-semibold">{t('body')}</p>
          <Pop inView from={{ opacity: 0, scale: 0 }} rotate={8} bounce={0.5} className="hidden text-primary sm:block">
            <Doodle name="flash" className="size-18" />
          </Pop>
        </div>
        <ul className="grid gap-x-12 gap-y-10 md:grid-cols-[1.4fr_1fr]">
          {gallery.map(({ n, photo, tilt, place, frame }) => (
            <li key={n} className={place}>
              <Pop inView amount={0.3} from={{ opacity: 0, y: 70, rotate: 0 }} rotate={tilt} duration={1.4}>
                <Image src={photo} alt={t(`items.${n}.photo`)} sizes="(min-width: 768px) 640px, 92vw" className={cn('w-full rounded-[20px] border-[6px] border-white object-cover', frame)} />
                <p className="mt-3 px-2 text-sm">{t(`items.${n}.caption`)}</p>
              </Pop>
            </li>
          ))}
        </ul>
        <div className="mx-auto flex max-w-160 items-center gap-6">
          <Pop inView from={{ opacity: 0, x: -80, y: 40 }} className="text-primary">
            <Doodle name="paperPlane" className="size-17" />
          </Pop>
          <p className="font-bold">{t('last')}</p>
        </div>
      </div>
    </section>
  )
}
