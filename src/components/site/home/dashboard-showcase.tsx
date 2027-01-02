import { useTranslations } from 'next-intl'
import { Carousel } from '../carousel'
import { PillLink } from '../pill'
import { SectionHead } from '../section'
import { PreviewFrame } from './dashboard-preview/preview-frame'

const screens = ['home', 'courses', 'chat', 'progress', 'tutors'] as const

export function DashboardShowcase() {
  const t = useTranslations('site.dashboard')

  return (
    <section className="site-section flex flex-col gap-10 bg-ink text-white">
      <div className="site-wrap">
        <SectionHead eyebrow={t('eyebrow')} title={t('title')} body={t('body')} onDark />
      </div>
      <Carousel
        label={t('label')}
        previous={t('previous')}
        next={t('next')}
        onDark
        itemClassName="w-[82vw] md:w-[46rem]"
        items={screens.map((key) => ({
          key,
          node: (
            <figure>
              <PreviewFrame screen={key} label={t(`items.${key}.alt`)} />
              <figcaption className="mt-4">
                <h3 className="type-h3">{t(`items.${key}.title`)}</h3>
                <p className="mt-1 text-ink-muted">{t(`items.${key}.body`)}</p>
              </figcaption>
            </figure>
          ),
        }))}
      />
      <PillLink href="/signup" className="mx-auto">{t('cta')}</PillLink>
    </section>
  )
}
