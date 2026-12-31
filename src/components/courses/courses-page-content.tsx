'use client'

import { useMemo, useState } from 'react'
import { useTranslations } from 'next-intl'
import { CourseCard, type CourseItem } from '@/components/courses/course-card'
import { CourseFilters, type CourseFilters as Filters } from '@/components/courses/course-filters'
import { PageHeading } from '@/components/layout/page-heading'
import type { CEFRLevel } from '@/lib/types/database'

const CEFR_ORDER: CEFRLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']
const FILTERS_FROM = 7

export function CoursesPageContent({ courses, userLevel }: { courses: CourseItem[]; userLevel: CEFRLevel }) {
  const t = useTranslations('coursesDash')
  const tf = useTranslations('filters')
  const [filters, setFilters] = useState<Filters>({ levels: [], category: 'all', status: 'all', search: '', sort: 'recommended' })

  const visible = useMemo(() => {
    const query = filters.search.trim().toLowerCase()
    const result = courses.filter(
      (c) =>
        (filters.levels.length === 0 || filters.levels.includes(c.level)) &&
        (filters.category === 'all' || c.category === filters.category) &&
        (filters.status === 'all' || c.progress.status === filters.status) &&
        (!query || [c.title, c.title_ja, c.description, c.description_ja].some((text) => text?.toLowerCase().includes(query)))
    )
    if (filters.sort === 'newest') return result.sort((a, b) => b.created_at.localeCompare(a.created_at))
    if (filters.sort === 'difficulty') return result.sort((a, b) => CEFR_ORDER.indexOf(a.level) - CEFR_ORDER.indexOf(b.level))
    // Recommended: the learner's own level first, then the set order.
    return result.sort((a, b) => Number(b.level === userLevel) - Number(a.level === userLevel) || a.sort_order - b.sort_order)
  }, [courses, filters, userLevel])

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeading title={t('title')}>
        <p className="text-base text-muted-foreground">{t('level', { level: userLevel })}</p>
      </PageHeading>
      {courses.length >= FILTERS_FROM && (
        <div className="mb-6">
          <CourseFilters onFilterChange={setFilters} />
        </div>
      )}
      {visible.length === 0 ? (
        <p className="py-12 text-base text-muted-foreground">{tf('noResults')}</p>
      ) : (
        <ul className="divide-y divide-border border-y border-border">
          {visible.map((course) => (
            <li key={course.id}>
              <CourseCard course={course} matchesLevel={course.level === userLevel} />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
