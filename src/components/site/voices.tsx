import Image from 'next/image'
import type { StaticImageData } from 'next/image'
import { useTranslations } from 'next-intl'
import asakusa from '@/assets/site/asakusa.webp'
import call from '@/assets/site/call.webp'
import daily from '@/assets/site/daily.webp'
import friends from '@/assets/site/friends.webp'
import hotel from '@/assets/site/hotel.webp'
import meeting from '@/assets/site/meeting.webp'
import next from '@/assets/site/next.webp'
import phone from '@/assets/site/phone.webp'
import station from '@/assets/site/station.webp'
import work from '@/assets/site/work.webp'
import { Carousel } from './carousel'
import { Doodle } from './doodle'
import type { DoodleName } from './doodle'
import { Pop } from './motion'
import { SpeakButton } from './speak-button'
import { Eyebrow } from './tape'

const scenes = [
  { key: 'meeting', photo: meeting, doodle: 'professionals' },
  { key: 'hotel', photo: hotel, doodle: 'travelers' },
  { key: 'small', photo: next, doodle: 'conversation' },
  { key: 'phone', photo: call, doodle: 'chat' },
  { key: 'cafe', photo: daily, doodle: 'smile' },
  { key: 'interview', photo: work, doodle: 'qualifications' },
  { key: 'station', photo: station, doodle: 'clock' },
  { key: 'decline', photo: phone, doodle: 'calendar' },
] as const satisfies readonly { key: string; photo: StaticImageData; doodle: DoodleName }[]

const fixes = [
  { key: 'little', photo: meeting },
  { key: 'discuss', photo: work },
  { key: 'there', photo: asakusa },
  { key: 'boring', photo: friends },
  { key: 'teach', photo: phone },
] as const

function Head({ doodle, title, body }: { doodle: DoodleName; title: string; body: string }) {
  return (
    <div className="site-wrap flex flex-col items-center gap-2 text-center">
      <Pop inView from={{ opacity: 0, scale: 0 }} bounce={0.5}>
        <Doodle name={doodle} className="size-12 text-[#d9a900]" />
      </Pop>
      <h3 className="type-lead">{title}</h3>
      <p className="text-muted-foreground">{body}</p>
    </div>
  )
}

// Example lines and corrections. These are practice material, not testimonials.
export function Voices() {
  const t = useTranslations('site.voices')
  const tc = useTranslations('site.common')
  const controls = { previous: tc('previous'), next: tc('next') }
  return (
    <section className="site-section flex flex-col gap-10 bg-muted">
      <div className="site-wrap flex flex-col gap-4">
        <Eyebrow>{t('eyebrow')}</Eyebrow>
        <h2 className="type-h2 max-w-[40rem]">{t('title')}</h2>
      </div>

      <Head doodle="rating" title={t('sceneTitle')} body={t('sceneBody')} />
      <Pop inView amount={0.1} from={{ opacity: 0, x: 120, y: 50, scale: 0.9 }} duration={1.3} bounce={0.2}>
        <Carousel
          label={t('sceneTitle')}
          {...controls}
          itemClassName="w-[min(80vw,21rem)]"
          items={scenes.map(({ key, photo, doodle }) => ({
            key,
            node: (
              <article className="flex h-100 flex-col rounded-[20px] bg-white p-6">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold">{t(`scenes.${key}.label`)}</p>
                  <Doodle name={doodle} className="size-9" />
                </div>
                <Doodle name="quote" className="mt-6 -ml-1 size-9 text-primary" />
                <p lang="en" className="type-lead mt-2">{t(`scenes.${key}.en`)}</p>
                <div className="mt-auto flex items-center gap-3">
                  <Image src={photo} alt="" sizes="52px" className="size-13 rounded-full object-cover" />
                  <p lang="ja" className="flex-1 text-sm leading-snug">{t(`scenes.${key}.ja`)}</p>
                  <SpeakButton text={t(`scenes.${key}.en`)} />
                </div>
              </article>
            ),
          }))}
        />
      </Pop>

      <FixCarousel />
    </section>
  )
}

function FixCarousel() {
  const t = useTranslations('site.voices')
  const tc = useTranslations('site.common')
  const controls = { previous: tc('previous'), next: tc('next') }
  return (
    <>
      <Head doodle="heart" title={t('fixTitle')} body={t('fixBody')} />
      <Pop inView amount={0.1} from={{ opacity: 0, x: -120, scale: 0.9 }} bounce={0.2}>
        <Carousel
          label={t('fixTitle')}
          {...controls}
          itemClassName="w-[min(86vw,46rem)]"
          items={fixes.map(({ key, photo }) => ({
            key,
            node: (
              <article className="grid h-full gap-6 rounded-[20px] bg-white p-5 sm:grid-cols-[12.5rem_1fr] sm:gap-8 sm:p-6">
                <Image src={photo} alt="" sizes="(min-width: 640px) 200px, 80vw" className="h-44 w-full rounded-[16px] object-cover sm:h-80" />
                <div className="flex flex-col">
                  <Doodle name="quote" className="-ml-1 size-9 text-primary" />
                  <h4 className="type-h3 mt-1">{t(`fixes.${key}.title`)}</h4>
                  <dl className="mt-5 grid gap-2">
                    <div>
                      <dt className="text-sm text-muted-foreground">{t('before')}</dt>
                      <dd lang="en"><del className="decoration-destructive decoration-2">{t(`fixes.${key}.before`)}</del></dd>
                    </div>
                    <div>
                      <dt className="text-sm text-muted-foreground">{t('after')}</dt>
                      <dd lang="en" className="font-bold text-primary">{t(`fixes.${key}.after`)}</dd>
                    </div>
                  </dl>
                  <p className="mt-4 text-muted-foreground">{t(`fixes.${key}.why`)}</p>
                  <p className="mt-auto pt-4 text-sm font-semibold">{t(`fixes.${key}.where`)}</p>
                </div>
              </article>
            ),
          }))}
        />
      </Pop>
    </>
  )
}

export function CorrectionExamples() {
  return (
    <section className="site-section flex flex-col gap-10 bg-muted">
      <FixCarousel />
    </section>
  )
}
