import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { Video, CircleCheck } from 'lucide-react'
import grain from '@/assets/art/grain.png'
import torn from '@/assets/art/tape-torn.webp'
import city from '@/assets/site/city.webp'
import person from '@/assets/site/hero.webp'
import { Doodle } from '../doodle'
import { Pop } from '../motion'
import { PillLink } from '../pill'
import { Eyebrow, Highlight, Tape } from '../tape'
import { WavyMarquee } from '../wavy-marquee'

export function Hero() {
  const t = useTranslations('site')
  return (
    <section className="relative isolate text-white">
      <div aria-hidden="true" className="site-hero-bg absolute inset-x-0 top-0 bottom-20 -z-20 md:bottom-28">
        <div className="site-grain size-full" style={{ backgroundImage: `url(${grain.src})` }} />
      </div>

      <div className="site-wrap grid items-center gap-14 pt-32 pb-24 lg:min-h-[47.5rem] lg:grid-cols-[1.08fr_1fr] lg:gap-8 lg:pt-44 lg:pb-24">
        <div className="flex flex-col items-start gap-6">
          <Pop from={{ opacity: 0, y: 14 }} duration={0.6} bounce={0.15}>
            <Eyebrow>{t('hero.eyebrow')}</Eyebrow>
          </Pop>
          <Pop from={{ opacity: 0, y: 18 }} duration={0.75} bounce={0.15} delay={0.06}>
            <h1 className="type-display">
              {t('hero.title')} <Highlight>{t('hero.highlight')}</Highlight>
            </h1>
          </Pop>
          <Pop from={{ opacity: 0, y: 16 }} duration={0.75} bounce={0.15} delay={0.12}>
            <p className="max-w-125 text-ink-muted">{t('hero.body')}</p>
          </Pop>
          <Pop from={{ opacity: 0, y: 14 }} duration={0.7} bounce={0.15} delay={0.18} className="flex flex-wrap gap-3">
            <PillLink href="/signup" tone="light">{t('common.start')}</PillLink>
            <PillLink href="/courses" tone="outline">{t('hero.courses')}</PillLink>
          </Pop>
        </div>

        <div className="relative mx-auto h-[27rem] w-full max-w-[22rem] sm:h-[37.5rem] sm:max-w-[31.5rem]">
          <Pop from={{ opacity: 0, scale: 0 }} rotate={36} bounce={0.5} delay={0.5} className="absolute -top-8 right-0 text-white/80 sm:-top-12 sm:-right-4">
            <Doodle name="doubleStroke" className="size-20 sm:size-28" />
          </Pop>
          <p className="absolute top-8 right-0 hidden rotate-[-4deg] leading-relaxed whitespace-pre-line text-white/85 sm:-right-4 sm:block">{t('hero.note')}</p>

          <Pop from={{ opacity: 0, x: 46, y: 16, rotate: 4 }} duration={1.5} bounce={0.2} delay={0.5} className="absolute top-3 -left-4 w-[62%] sm:top-2 sm:-left-12">
            <Image src={torn} alt="" sizes="320px" className="h-auto w-full" />
          </Pop>

          <Pop from={{ opacity: 0, rotate: 0 }} rotate={8} duration={1.4} delay={0.5} className="absolute top-[31%] right-0 h-[45%] w-[52%] overflow-hidden rounded-[20px] border-[6px] border-white sm:-right-4">
            <Image src={city} alt={t('hero.city')} sizes="(min-width: 640px) 300px, 190px" className="size-full object-cover" />
          </Pop>

          <Pop from={{ opacity: 0, rotate: 0 }} rotate={-4} duration={1.6} className="absolute top-[5%] left-[1%] h-[81%] w-[74%] overflow-hidden rounded-[24px] border-[6px] border-white bg-secondary sm:rounded-[28px]">
            <Image src={person} alt={t('hero.photo')} sizes="(min-width: 640px) 380px, 270px" preload className="size-full object-cover object-[50%_35%]" />
          </Pop>

          <Pop from={{ scale: 0 }} rotate={-2} delay={0.5} className="absolute bottom-0 left-[10%] w-[66%]">
            <div className="site-float rounded-[16px] bg-white p-4 text-ink shadow-[0_12px_40px_rgb(8_18_60/0.18)] sm:p-5">
              <p className="flex items-center gap-2 text-lg leading-tight font-bold sm:text-2xl">
                {t('hero.cardTitle')}
                <CircleCheck className="size-5 text-[#4a9a14]" aria-hidden="true" />
              </p>
              <p lang="en" className="mt-1.5 text-sm text-muted-foreground">{t('hero.cardLine1')}</p>
              <p lang="ja" className="text-sm text-muted-foreground">{t('hero.cardLine2')}</p>
            </div>
          </Pop>

          <Pop from={{ scale: 0 }} delay={0.7} bounce={0.4} className="absolute right-0 bottom-[23%] sm:-right-6">
            <div className="site-float-slow flex items-center gap-2 rounded-full bg-white px-3.5 py-2.5 text-sm whitespace-nowrap text-ink shadow-[0_8px_24px_rgb(8_18_60/0.18)]">
              <Video className="size-5 text-primary" aria-hidden="true" />
              {t('hero.online')}
            </div>
          </Pop>

          <Pop from={{ scale: 0 }} bounce={0.5} delay={0.5} className="absolute top-[30%] -left-6 hidden text-white/90 sm:-left-26 lg:block">
            <Doodle name="spark" className="size-20" />
          </Pop>
          <Pop from={{ scale: 0 }} bounce={0.5} delay={0.6} className="absolute top-[58%] -left-4 text-ink sm:-left-14">
            <Doodle name="doubleLoopArrow" className="size-13 sm:size-15" />
          </Pop>
          <Pop from={{ scale: 0 }} bounce={0.5} delay={0.6} className="absolute right-0 bottom-[7%] sm:-right-2">
            <Tape className="static w-20" />
          </Pop>
        </div>
      </div>

      <div className="-mt-14 -mb-12 md:-mt-24 md:-mb-24">
        <WavyMarquee words={t.raw('marquee') as string[]} />
      </div>
    </section>
  )
}
