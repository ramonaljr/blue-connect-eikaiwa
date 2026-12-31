'use client'

import { useTranslations } from 'next-intl'
import { EmptyState } from '@/components/layout/empty-state'
import type { ProgressData } from '@/lib/progress-data'
import { cn } from '@/lib/utils'

export function SkillBars({ skills }: { skills: ProgressData['skills'] }) {
  const t = useTranslations('progressPage')
  const ts = useTranslations('skills')

  if (!skills) {
    return <EmptyState title={t('skillsEmpty')} body={t('skillsEmptyBody')} action={{ href: '/dashboard/courses', label: t('seeCourses') }} />
  }

  // A zero means "not measured yet", so it can't be the weakest skill.
  const measured = Object.entries(skills).filter(([, score]) => score > 0) as [keyof typeof skills, number][]
  const weakest = measured.reduce((low, entry) => (entry[1] < low[1] ? entry : low), measured[0])

  return (
    <section>
      <h2 className="text-xl font-bold md:text-2xl">{weakest ? t('skillsNext', { skill: ts(weakest[0]) }) : t('skillsTitle')}</h2>
      <dl className="mt-6 max-w-2xl space-y-5">
        {(Object.entries(skills) as [keyof typeof skills, number][]).map(([skill, score]) => (
          <div key={skill}>
            <div className="flex justify-between text-base">
              <dt className="font-medium">{ts(skill)}</dt>
              <dd className="font-bold tabular-nums">{score > 0 ? `${score}%` : '–'}</dd>
            </div>
            <div aria-hidden="true" className="mt-2 h-3 overflow-hidden rounded-full bg-muted">
              <div className={cn('h-full rounded-full', skill === weakest?.[0] ? 'bg-primary' : 'bg-primary/45')} style={{ width: `${score}%` }} />
            </div>
          </div>
        ))}
      </dl>
    </section>
  )
}
