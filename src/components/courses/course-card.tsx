'use client'

import { useLocale, useTranslations } from 'next-intl'
import { ChevronRight } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import { Progress } from '@/components/ui/progress'
import type { CourseProgress } from '@/lib/course-progress'
import type { Course } from '@/lib/types/database'
import { cn } from '@/lib/utils'

export type CourseItem = Course & { unitCount: number; progress: CourseProgress }

export function CourseCard({ course, matchesLevel }: { course: CourseItem; matchesLevel: boolean }) {
  const t = useTranslations('coursesDash')
  const locale = useLocale()
  const { status, percent } = course.progress

  return (
    <Link
      href={`/dashboard/courses/${course.id}`}
      className="group grid grid-cols-[3.5rem_1fr_auto] items-center gap-x-4 py-6 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 md:grid-cols-[5.5rem_1fr_auto] md:gap-x-6"
    >
      <span className={cn('text-3xl font-bold md:text-5xl', matchesLevel ? 'text-primary' : 'text-muted-foreground')}>{course.level}</span>
      <span className="min-w-0">
        <span className="block text-lg font-bold group-hover:text-primary md:text-xl">{locale === 'ja' ? course.title_ja : course.title}</span>
        <span className="mt-1 block max-w-prose text-base text-muted-foreground">{locale === 'ja' ? course.description_ja : course.description}</span>
        <span className="mt-2 flex flex-wrap gap-x-4 text-sm">
          {matchesLevel && <span className="font-semibold text-primary">{t('forYou')}</span>}
          <span className="text-muted-foreground">{course.unitCount > 0 ? t('units', { count: course.unitCount }) : t('preparing')}</span>
          {status !== 'not_started' && <span className="font-semibold">{t('progress', { percent })}</span>}
        </span>
        {status !== 'not_started' && <Progress value={percent} className="mt-3 max-w-sm" />}
      </span>
      <ChevronRight className="size-6 text-muted-foreground" aria-hidden="true" />
    </Link>
  )
}
