import { requireAuth } from '@/lib/auth/guard'
import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { getTranslations } from 'next-intl/server'
import { Check, ChevronLeft, Lock } from 'lucide-react'
import { EmptyState } from '@/components/layout/empty-state'
import { buttonVariants } from '@/components/ui/button-variants'
import { Link } from '@/i18n/navigation'
import { cn } from '@/lib/utils'

export default async function CourseDetailPage({
  params,
}: {
  params: Promise<{ id: string; locale: string }>
}) {
  const { id, locale } = await params
  const user = await requireAuth()
  const supabase = await createClient()

  const { data: course } = await supabase
    .from('courses')
    .select('*')
    .eq('id', id)
    .single()

  if (!course) notFound()

  const { data: units } = await supabase
    .from('course_units')
    .select('*')
    .eq('course_id', id)
    .order('sort_order')

  const { data: progress } = await supabase
    .from('learner_progress')
    .select('unit_id, status, score')
    .eq('user_id', user.id)
    .eq('course_id', id)

  const progressMap = new Map(progress?.map((p) => [p.unit_id, p]) ?? [])

  const title = locale === 'ja' ? course.title_ja : course.title
  const description = locale === 'ja' ? course.description_ja : course.description

  const t = await getTranslations('courseDetail')
  const unitList = units ?? []
  const statusOf = (unitId: string) => progressMap.get(unitId)?.status
  const done = unitList.filter((u) => statusOf(u.id) === 'completed').length
  const nextUnit = unitList.find((u) => statusOf(u.id) !== 'completed') ?? unitList[0]
  const cta = done > 0 && done === unitList.length ? 'review' : progress?.length ? 'continue' : 'start'

  return (
    <div className="mx-auto max-w-4xl">
      <Link href="/dashboard/courses" className="-ml-1 inline-flex min-h-11 items-center gap-1 text-base text-muted-foreground hover:text-foreground">
        <ChevronLeft className="size-5" aria-hidden="true" />
        {t('back')}
      </Link>
      <header className="mt-2 rounded-[2rem] bg-ink p-6 text-ink-foreground md:p-10">
        <p className="text-lg font-bold text-ink-line">{course.level}</p>
        <h1 className="mt-1 text-3xl leading-tight font-bold tracking-tight md:text-5xl">{title}</h1>
        <p className="mt-3 max-w-prose text-base leading-relaxed text-ink-muted md:text-lg">{description}</p>
        {nextUnit && (
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link href={`/dashboard/courses/${id}/units/${nextUnit.id}`} className={buttonVariants({ size: 'xl', className: 'bg-ink-foreground text-ink hover:bg-ink-foreground/90' })}>
              {t(cta)}
            </Link>
            <p className="text-base text-ink-muted">{t('progress', { done, total: unitList.length })}</p>
          </div>
        )}
      </header>

      <section className="mt-10">
        {unitList.length === 0 ? (
          <EmptyState title={t('empty')} body={t('emptyBody')} action={{ href: '/dashboard/ai-chat', label: t('talk') }} />
        ) : (
          <>
            <h2 className="text-xl font-bold">{t('units')}</h2>
            <ol className="mt-4">
              {unitList.map((unit, i) => {
                const status = statusOf(unit.id)
                const locked = !status && i > 0 && statusOf(unitList[i - 1].id) !== 'completed'
                const score = progressMap.get(unit.id)?.score
                const row = (
                  <>
                    <span className={cn('relative z-10 flex size-11 shrink-0 items-center justify-center rounded-full border-[3px] font-bold', status === 'completed' ? 'border-primary bg-primary text-primary-foreground' : locked ? 'border-border bg-background text-muted-foreground' : 'border-primary bg-background text-primary')}>
                      {status === 'completed' ? <Check className="size-5" strokeWidth={3} aria-hidden="true" /> : locked ? <Lock className="size-4" aria-hidden="true" /> : i + 1}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className={cn('block text-lg font-semibold', locked && 'text-muted-foreground')}>{locale === 'ja' ? unit.title_ja : unit.title}</span>
                      <span className="text-[0.9375rem] text-muted-foreground">
                        {locked ? t('locked') : status === 'completed' ? t('completed') : status === 'in_progress' ? t('inProgress') : null}
                        {score != null && <span className="ml-3">{t('score', { score: Math.round(score) })}</span>}
                      </span>
                    </span>
                  </>
                )
                return (
                  <li key={unit.id} className="relative">
                    {i > 0 && <span aria-hidden="true" className={cn('absolute bottom-1/2 left-5 h-full w-1', statusOf(unitList[i - 1].id) === 'completed' ? 'bg-primary' : 'bg-border')} />}
                    {locked ? (
                      <div className="flex min-h-20 items-center gap-5">{row}</div>
                    ) : (
                      <Link href={`/dashboard/courses/${id}/units/${unit.id}`} className="flex min-h-20 items-center gap-5 rounded-2xl outline-none hover:text-primary focus-visible:ring-3 focus-visible:ring-ring/50">{row}</Link>
                    )}
                  </li>
                )
              })}
            </ol>
          </>
        )}
      </section>
    </div>
  )
}
