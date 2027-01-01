import { getTranslations, setRequestLocale } from 'next-intl/server'
import laptop from '@/assets/site/laptop.webp'
import { FinalCta } from '@/components/site/final-cta'
import { PageHero } from '@/components/site/page-hero'
import { ProgramRow } from '@/components/site/program-row'
import { programKeys } from '@/content/programs'
import { getPublicCourses } from '@/lib/public-courses'
import { siteMetadata } from '@/lib/site-metadata'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props) {
  return siteMetadata((await params).locale, 'courses')
}

export default async function CoursesPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations('site.coursesPage')
  const { states, extra } = await getPublicCourses()

  return (
    <>
      <PageHero eyebrow={t('eyebrow')} title={t('title')} body={t('body')} photo={laptop} alt={t('photo')} doodles={['onlineVideoCall', 'star']} />
      <div className="site-wrap flex flex-col gap-4 pb-14 lg:pb-24">
        <p className="type-card mb-6 lg:mb-14">{t('line')}</p>
        {programKeys.map((key) => states[key] !== 'hidden' && <ProgramRow key={key} program={key} soon={states[key] === 'soon'} />)}
        {extra.length > 0 && (
          <section className="mt-10">
            <h2 className="type-h3">{t('more')}</h2>
            <ul className="mt-5 grid gap-4 md:grid-cols-2">
              {extra.map((course) => (
                <li key={course.id} className="rounded-[20px] border-2 border-border bg-muted p-6">
                  <p className="type-tag text-primary">{course.level}</p>
                  <h3 className="type-card mt-2">{locale === 'ja' ? course.title_ja : course.title}</h3>
                  <p className="mt-2 text-muted-foreground">{locale === 'ja' ? course.description_ja : course.description}</p>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
      <FinalCta />
    </>
  )
}
