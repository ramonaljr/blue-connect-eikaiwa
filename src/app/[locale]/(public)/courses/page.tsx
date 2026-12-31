import { getTranslations, setRequestLocale } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import { buttonVariants } from '@/components/ui/button-variants'
import { ClosingCta } from '@/components/landing/closing-cta'
import { FooterNav } from '@/components/landing/footer-nav'
import { WordOrderDemo } from '@/components/landing/word-order-demo'
import { createClient } from '@/lib/supabase/server'

const heading = 'text-3xl leading-tight font-bold tracking-tight md:text-5xl md:leading-[1.15]'

export default async function CoursesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations('coursesPage')
  const supabase = await createClient()
  const { data: courses, error } = await supabase
    .from('courses')
    .select('id, title, title_ja, description, description_ja, level')
    .eq('is_published', true)
    .order('sort_order')

  return (
    <main>
      <section className="mx-auto max-w-6xl px-5 pt-12 pb-16 md:pt-20 md:pb-24">
        <h1 className="max-w-4xl text-4xl leading-tight font-extrabold tracking-tight md:text-7xl md:leading-[1.1]">{t('title')}</h1>
        <div className="mt-6 flex flex-col gap-6 md:flex-row md:items-end md:justify-between md:gap-12">
          <p className="max-w-xl text-lg leading-relaxed text-muted-foreground">{t('subtitle')}</p>
          <Link href="/signup" className={buttonVariants({ size: 'xl', className: 'shrink-0 self-start md:self-auto' })}>{t('cta')}</Link>
        </div>
      </section>

      <section className="border-y border-border bg-card">
        <div className="mx-auto max-w-6xl px-5 py-16 md:py-24">
          <h2 className={heading}>{t('list.title')}</h2>
          {error || !courses?.length ? (
            <p className="mt-8 text-lg text-muted-foreground">{t(error ? 'list.failed' : 'list.empty')}</p>
          ) : (
            <ul className="mt-8 divide-y divide-border md:mt-12">
              {courses.map((course) => (
                <li key={course.id} className="grid grid-cols-[4.5rem_1fr] items-baseline gap-x-5 gap-y-2 py-7 md:grid-cols-[8rem_1fr_1.2fr] md:gap-x-8 md:py-9">
                  <p className="text-4xl font-bold tracking-tight text-primary md:text-5xl">{course.level}</p>
                  <h3 className="text-2xl font-bold md:text-3xl">{locale === 'ja' ? course.title_ja : course.title}</h3>
                  <p className="col-start-2 leading-relaxed text-muted-foreground md:col-start-3 md:text-lg">
                    {locale === 'ja' ? course.description_ja : course.description}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-20 md:py-28">
        <h2 className={heading}>{t('try.title')}</h2>
        <p className="mt-4 mb-10 text-lg text-muted-foreground">{t('try.body')}</p>
        <WordOrderDemo />
      </section>

      <section className="bg-accent/60">
        <div className="mx-auto max-w-6xl px-5 py-20 md:py-28">
          <h2 className={`${heading} max-w-3xl`}>{t('kinds.title')}</h2>
          <dl className="mt-12 grid gap-10 md:grid-cols-2 md:gap-16">
            {(['input', 'output'] as const).map((key) => (
              <div key={key}>
                <dt className="text-2xl font-bold">{t(`kinds.${key}`)}</dt>
                <dd className="mt-3 text-lg leading-relaxed text-muted-foreground">{t(`kinds.${key}List`)}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <ClosingCta />
      <FooterNav />
    </main>
  )
}
