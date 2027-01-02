import { requireAuth } from '@/lib/auth/guard'
import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { UnitContentRenderer } from '@/components/courses/unit-content-renderer'
import { UnitExercises } from '@/components/courses/unit-exercises'
import { Link } from '@/i18n/navigation'
import { buttonVariants } from '@/components/ui/button-variants'
import { getTranslations } from 'next-intl/server'
import { ChevronLeft, ChevronRight } from 'lucide-react'

export default async function UnitDetailPage({
  params,
}: {
  params: Promise<{ id: string; unitId: string; locale: string }>
}) {
  const { id: courseId, unitId, locale } = await params
  await requireAuth()
  const supabase = await createClient()

  // Fetch unit
  const { data: unit } = await supabase
    .from('course_units')
    .select('*')
    .eq('id', unitId)
    .eq('course_id', courseId)
    .single()

  if (!unit) notFound()

  // Fetch exercises for this unit
  const { data: exercises } = await supabase
    .from('course_exercises')
    .select('*')
    .eq('unit_id', unitId)
    .order('sort_order')

  // Fetch all units for navigation (prev/next)
  const { data: allUnits } = await supabase
    .from('course_units')
    .select('id, title, title_ja, sort_order')
    .eq('course_id', courseId)
    .order('sort_order')

  const currentIndex = allUnits?.findIndex((u) => u.id === unitId) ?? 0
  const prevUnit = currentIndex > 0 ? allUnits?.[currentIndex - 1] : null
  const nextUnit =
    allUnits && currentIndex < allUnits.length - 1
      ? allUnits[currentIndex + 1]
      : null

  const title = locale === 'ja' ? unit.title_ja : unit.title

  const t = await getTranslations('unitPage')
  const courseHref = `/dashboard/courses/${courseId}`

  return (
    <div className="mx-auto max-w-3xl">
      <Link href={courseHref} className="-ml-1 inline-flex min-h-11 items-center gap-1 text-base text-muted-foreground hover:text-foreground">
        <ChevronLeft className="size-5" aria-hidden="true" />
        {t('back')}
      </Link>
      <header className="mt-2">
        <p className="text-base text-muted-foreground tabular-nums">
          {t('position', { current: currentIndex + 1, total: allUnits?.length ?? 0 })}
        </p>
        <h1 className="mt-1 text-2xl leading-tight font-bold tracking-tight md:text-4xl">{title}</h1>
      </header>

      <div className="mt-8 space-y-12">
        <UnitContentRenderer content={unit.content} locale={locale} />
        {exercises && exercises.length > 0 && <UnitExercises exercises={exercises} locale={locale} />}
      </div>

      <nav className="mt-12 flex flex-wrap justify-between gap-3 border-t border-border pt-6">
        {prevUnit && (
          <Link href={`${courseHref}/units/${prevUnit.id}`} className={buttonVariants({ variant: 'outline', size: 'xl' })}>
            <ChevronLeft className="size-5" aria-hidden="true" />
            {t('previous')}
          </Link>
        )}
        <Link
          href={nextUnit ? `${courseHref}/units/${nextUnit.id}` : courseHref}
          className={buttonVariants({ size: 'xl', className: 'ml-auto' })}
        >
          {nextUnit ? t('next') : t('back')}
          {nextUnit && <ChevronRight className="size-5" aria-hidden="true" />}
        </Link>
      </nav>
    </div>
  )
}
