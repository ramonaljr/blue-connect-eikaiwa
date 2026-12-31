'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { EmptyState } from '@/components/layout/empty-state'
import { PageHeading } from '@/components/layout/page-heading'
import { buttonVariants } from '@/components/ui/button-variants'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Link } from '@/i18n/navigation'
import { LessonCard, type LessonItem } from './lesson-card'

export function LessonsPageContent({ lessons }: { lessons: LessonItem[] }) {
  const t = useTranslations('lessonsPage')
  const [now] = useState(() => Date.now())
  // A lesson stays joinable until its time is up, not only until it starts.
  const isOpen = (l: LessonItem) =>
    l.status === 'in_progress' || (l.status === 'scheduled' && new Date(l.scheduled_at).getTime() + l.duration_minutes * 60_000 > now)

  const groups = [
    { key: 'upcoming', items: lessons.filter(isOpen).reverse() },
    { key: 'past', items: lessons.filter((l) => l.status !== 'canceled' && !isOpen(l)) },
    { key: 'canceled', items: lessons.filter((l) => l.status === 'canceled') },
  ] as const

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeading title={t('title')}>
        <Link href="/dashboard/tutors" className={buttonVariants({ size: 'lg' })}>{t('find')}</Link>
      </PageHeading>
      <Tabs defaultValue="upcoming" className="gap-6">
        <TabsList>
          {groups.map(({ key, items }) => (
            <TabsTrigger key={key} value={key}>
              {t(key)}
              {items.length > 0 && <span className="tabular-nums">{items.length}</span>}
            </TabsTrigger>
          ))}
        </TabsList>
        {groups.map(({ key, items }) => (
          <TabsContent key={key} value={key}>
            {items.length > 0 ? (
              <ul className="divide-y divide-border border-y border-border">
                {items.map((lesson) => (
                  <li key={lesson.id}><LessonCard lesson={lesson} variant={key} /></li>
                ))}
              </ul>
            ) : key === 'upcoming' ? (
              <EmptyState title={t('emptyUpcoming')} body={t('emptyUpcomingBody')} action={{ href: '/dashboard/tutors', label: t('find') }} />
            ) : (
              <EmptyState title={t(key === 'past' ? 'emptyPast' : 'emptyCanceled')} />
            )}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  )
}
