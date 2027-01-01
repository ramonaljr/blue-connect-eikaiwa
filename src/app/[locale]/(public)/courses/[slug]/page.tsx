import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { Faq } from '@/components/site/faq'
import { FinalCta } from '@/components/site/final-cta'
import { GettingStarted } from '@/components/site/getting-started'
import { ProgramHero, ProgramPanel, ProgramStages, SamplePlan, WhyLearn } from '@/components/site/program-detail'
import { ProgramRow } from '@/components/site/program-row'
import { CorrectionExamples } from '@/components/site/voices'
import { programBySlug, programs, type ProgramKey } from '@/content/programs'
import { getPublicCourses, type CourseState } from '@/lib/public-courses'

type Props = { params: Promise<{ locale: string; slug: string }> }

const related: Record<ProgramKey, ProgramKey> = {
  foundations: 'chat',
  daily: 'voice',
  toeic: 'tutor',
  chat: 'tutor',
  voice: 'tutor',
  tutor: 'chat',
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params
  const key = programBySlug(slug)
  if (!key) return {}
  const t = await getTranslations({ locale, namespace: 'site.programs.items' })
  const title = `${t(`${key}.title`)} | Blue Connect Eikaiwa`
  const description = t(`${key}.summary`)
  return { title, description, openGraph: { title, description, type: 'website', siteName: 'Blue Connect Eikaiwa' } }
}

export default async function ProgramPage({ params }: Props) {
  const { locale, slug } = await params
  setRequestLocale(locale)
  const key = programBySlug(slug)
  if (!key) notFound()

  const t = await getTranslations('site')
  const state: CourseState = (programs[key].category && (await getPublicCourses()).states[key]) || 'open'
  if (state === 'hidden') notFound()

  return (
    <>
      <ProgramHero program={key} />
      <ProgramStages program={key} />
      <ProgramPanel program={key} soon={state === 'soon'} />
      <CorrectionExamples />
      <Faq
        name="program-faq"
        eyebrow={t('detail.faq.eyebrow')}
        title={t('detail.faq.title')}
        body={t('detail.faq.body')}
        items={(['1', '2', '3'] as const).map((n) => ({ q: t(`program.${key}.faq.${n}.q`), a: t(`program.${key}.faq.${n}.a`) }))}
      />
      <WhyLearn />
      <SamplePlan />
      <GettingStarted />
      <section className="site-section bg-ink">
        <div className="site-wrap flex flex-col gap-10">
          <h2 className="type-h2 text-white">{t('detail.related')}</h2>
          <ProgramRow program={related[key]} className="border-white" />
        </div>
      </section>
      <FinalCta />
    </>
  )
}
