import { useTranslations } from 'next-intl'
import { setRequestLocale } from 'next-intl/server'
import { use } from 'react'
import { Faq } from '@/components/site/faq'
import { FinalCta } from '@/components/site/final-cta'
import { GettingStarted } from '@/components/site/getting-started'
import { AboutUs } from '@/components/site/home/about-us'
import { BlogTeaser } from '@/components/site/home/blog-teaser'
import { DashboardShowcase } from '@/components/site/home/dashboard-showcase'
import { Hero } from '@/components/site/home/hero'
import { Outcomes } from '@/components/site/home/outcomes'
import { PainPoints } from '@/components/site/home/pain-points'
import { Phrases } from '@/components/site/home/phrases'
import { ProgramsStack } from '@/components/site/home/programs-stack'
import { LessonSteps } from '@/components/site/lesson-steps'
import { Roadmap } from '@/components/site/roadmap'
import { Timetable } from '@/components/site/timetable'
import { Voices } from '@/components/site/voices'
import { siteMetadata } from '@/lib/site-metadata'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props) {
  return siteMetadata((await params).locale, 'home')
}

const questions = ['1', '2', '3', '4', '5', '6', '7', '8'] as const

export default function HomePage({ params }: Props) {
  setRequestLocale(use(params).locale)
  const t = useTranslations('site.faq')

  return (
    <>
      <Hero />
      <PainPoints />
      <Outcomes />
      <AboutUs />
      <ProgramsStack />
      <LessonSteps />
      <DashboardShowcase />
      <Roadmap />
      <Timetable />
      <GettingStarted />
      <Voices />
      <Phrases />
      <BlogTeaser />
      <Faq
        name="home-faq"
        eyebrow={t('eyebrow')}
        title={t('title')}
        body={t('body')}
        items={questions.map((n) => ({ q: t(`items.${n}.q`), a: t(`items.${n}.a`) }))}
      />
      <FinalCta />
    </>
  )
}
