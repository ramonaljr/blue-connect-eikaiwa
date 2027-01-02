'use client'

import { useState } from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { AIChatPageContent } from '@/components/ai/ai-chat-page-content'
import { Logo } from '@/components/brand/logo'
import { CoursesPageContent } from '@/components/courses/courses-page-content'
import { HomeView } from '@/components/dashboard/home-view'
import { navAreas } from '@/components/layout/nav-data'
import { ProgressPageContent } from '@/components/progress/progress-page-content'
import { TutorsPageContent } from '@/components/tutors/tutors-page-content'
import { cn } from '@/lib/utils'
import { sampleData } from './sample-data'

export type ScreenName = 'home' | 'courses' | 'chat' | 'progress' | 'tutors'

const paths: Record<ScreenName, string> = {
  home: '/dashboard',
  courses: '/dashboard/courses',
  chat: '/dashboard/ai-chat',
  progress: '/dashboard/progress',
  tutors: '/dashboard/tutors',
}

// The real dashboard pages, filled with made-up data.
export function Screen({ name }: { name: ScreenName }) {
  const t = useTranslations('nav')
  const locale = useLocale()
  const [data] = useState(() => sampleData(Date.now(), locale))
  const { top, groups } = navAreas.learner
  const nav = [...top, ...groups.flatMap((group) => group.items)]

  return (
    <div className="flex h-full bg-background text-left text-base text-foreground">
      <div className="hidden w-56 shrink-0 flex-col gap-1 border-r border-border bg-sidebar p-3 text-[0.9375rem] md:flex">
        <div className="mb-3 px-2 py-2">
          <Logo markClassName="h-6" />
        </div>
        {nav.map((item) => (
          <span
            key={item.href}
            className={cn(
              'flex h-10 items-center gap-3 rounded-xl px-3 font-medium text-muted-foreground',
              item.href === paths[name] && 'bg-primary text-primary-foreground'
            )}
          >
            <item.icon className="size-5 shrink-0" aria-hidden="true" />
            {t(item.label)}
          </span>
        ))}
      </div>
      <div className="min-w-0 flex-1 overflow-hidden p-4 md:p-8">
        {name === 'home' && <HomeView {...data.home} />}
        {name === 'courses' && <CoursesPageContent courses={data.courses} userLevel="A2" />}
        {name === 'chat' && (
          <div className="mx-auto max-w-6xl">
            <AIChatPageContent conversations={data.conversations} usageRemaining={-1} tier="pro" />
          </div>
        )}
        {name === 'progress' && (
          <ProgressPageContent user={{ id: 'sample', xp: 2450, streakDays: 6, longestStreak: 14, englishLevel: 'A2' }} data={data.progress} />
        )}
        {name === 'tutors' && <TutorsPageContent tutors={data.tutors} locale={locale} />}
      </div>
    </div>
  )
}
