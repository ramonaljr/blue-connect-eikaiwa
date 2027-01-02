import Image from 'next/image'
import { useTranslations } from 'next-intl'
import desk from '@/assets/site/step3.webp'
import { FinalCta } from '@/components/site/final-cta'
import { Pop } from '@/components/site/motion'
import { PillLink } from '@/components/site/pill'

const tag = 'absolute left-1/2 w-max -translate-x-1/2 text-sm text-ink'

export default function NotFound() {
  const t = useTranslations('site.notFound')
  return (
    <>
      <section className="site-wrap grid items-center gap-12 pt-28 pb-14 lg:grid-cols-[1fr_35rem] lg:pt-42 lg:pb-24">
        <div className="flex flex-col items-start gap-5">
          <Pop from={{ opacity: 0, y: 18 }} duration={0.7} bounce={0.15}>
            <h1 className="type-display">{t('title')}</h1>
          </Pop>
          <Pop from={{ opacity: 0, y: 14 }} duration={0.65} bounce={0.15} delay={0.08}>
            <p>{t('body')}</p>
          </Pop>
          <Pop from={{ opacity: 0, y: 14 }} duration={0.65} bounce={0.15} delay={0.14} className="flex flex-wrap gap-3">
            <PillLink href="/" tone="dark">{t('home')}</PillLink>
            <PillLink href="/courses" tone="outlineDark">{t('courses')}</PillLink>
          </Pop>
        </div>
        <div className="relative overflow-hidden rounded-[20px]">
          <Image src={desk} alt={t('photo')} preload sizes="(min-width: 1024px) 560px, 92vw" className="aspect-[560/595] w-full object-cover brightness-75" />
          <div lang="en" className="absolute inset-0 m-auto flex h-64 w-full items-center justify-center">
            <p aria-hidden="true" className="text-[7rem] leading-none font-extrabold tracking-[-0.06em] text-white sm:text-[10rem]">404</p>
            <div className={`${tag} top-0`}>
              <Pop from={{ scale: 0 }} rotate={-3} delay={0.3} bounce={0.5} className="rounded-[14px] rounded-bl-[4px] bg-white px-4 py-2.5">{t('ask')}</Pop>
            </div>
            <div className={`${tag} bottom-0`}>
              <Pop from={{ scale: 0 }} rotate={3} delay={0.7} bounce={0.5} className="rounded-[14px] rounded-br-[4px] bg-white px-4 py-2.5">{t('answer')}</Pop>
            </div>
          </div>
        </div>
      </section>
      <FinalCta />
    </>
  )
}
