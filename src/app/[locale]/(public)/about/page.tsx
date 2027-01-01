import { getTranslations, setRequestLocale } from 'next-intl/server'
import wave from '@/assets/site/wave.webp'
import { AboutFacts, AboutGallery, AboutHow, AboutStory, AboutWho } from '@/components/site/about-sections'
import { FinalCta } from '@/components/site/final-cta'
import { PageHero } from '@/components/site/page-hero'
import { PillLink } from '@/components/site/pill'
import { Voices } from '@/components/site/voices'
import { siteMetadata } from '@/lib/site-metadata'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props) {
  return siteMetadata((await params).locale, 'about')
}

export default async function AboutPage({ params }: Props) {
  setRequestLocale((await params).locale)
  const t = await getTranslations('site.aboutPage')
  return (
    <>
      <PageHero eyebrow={t('eyebrow')} title={t('title')} photo={wave} alt={t('photo')} doodles={['smile', 'star']}>
        <PillLink href="/courses" tone="dark">{t('cta')}</PillLink>
      </PageHero>
      <AboutFacts />
      <AboutStory />
      <AboutHow />
      <AboutWho />
      <Voices />
      <AboutGallery />
      <FinalCta />
    </>
  )
}
