import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { programKeys, programs } from '@/content/programs'
import { cn } from '@/lib/utils'
import { Parallax } from '../motion'
import { PillLink } from '../pill'
import { ProgramFacts } from '../program-facts'
import { SectionHead } from '../section'
import { StackingCards } from '../stacking-cards'

export function ProgramsStack() {
  const t = useTranslations('site.programs')
  return (
    <section className="site-section flex flex-col gap-10">
      <div className="site-wrap">
        <SectionHead eyebrow={t('eyebrow')} title={t('title')} body={t('body')} />
      </div>
      <div className="mx-auto w-full max-w-[90rem] px-3 md:px-6 lg:px-10">
        <StackingCards
          items={programKeys.map((key) => ({
            key,
            node: (
              <article className="relative isolate flex flex-col overflow-hidden rounded-[28px] bg-ink p-1.5 lg:h-[min(51.75rem,calc(100dvh-6.5rem))] lg:min-h-[36rem] lg:rounded-[40px] lg:p-5">
                <div className="relative -z-10 h-64 overflow-hidden rounded-[22px] sm:h-96 lg:absolute lg:inset-0 lg:h-auto lg:rounded-none">
                  <Parallax y={36} className="size-full">
                    <Image src={programs[key].photo} alt={t(`items.${key}.photo`)} fill sizes="(min-width: 1440px) 1360px, 96vw" className={cn('object-cover', programs[key].position)} />
                  </Parallax>
                  <div aria-hidden="true" className="absolute inset-0 hidden bg-linear-to-r from-ink/85 via-ink/45 to-ink/5 lg:block" />
                </div>
                <div className="p-4 text-white lg:max-w-[34rem] lg:p-5">
                  <p className="type-tag w-fit rounded-full bg-white px-3 py-1.5 text-ink">{t(`items.${key}.tag`)}</p>
                  <h3 className="type-h2 mt-4">{t(`items.${key}.title`)}</h3>
                  <p className="mt-4 max-w-100 text-white/90">{t(`items.${key}.summary`)}</p>
                </div>
                <div className="rounded-[20px] bg-white p-5 lg:absolute lg:right-6 lg:bottom-6 lg:w-[32.5rem] lg:p-8">
                  <p className="mb-4 text-sm font-semibold">{t('info')}</p>
                  <ProgramFacts program={key} />
                  <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                    <p className="type-card">{t(`items.${key}.price`)}</p>
                    <PillLink href={`/courses/${programs[key].slug}`} tone="dark">{t('view')}</PillLink>
                  </div>
                </div>
              </article>
            ),
          }))}
        />
      </div>
      <PillLink href="/courses" tone="dark" className="mx-auto">{t('all')}</PillLink>
    </section>
  )
}
