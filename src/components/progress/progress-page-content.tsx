'use client'

import { useTranslations } from 'next-intl'
import { PageHeading } from '@/components/layout/page-heading'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import type { ProgressData } from '@/lib/progress-data'
import { AchievementsGrid } from './achievements-grid'
import { GoalsSection } from './goals-section'
import { ProgressOverview, type ProgressUser } from './progress-overview'
import { PronunciationTab } from './pronunciation-tab'
import { SkillBars } from './skill-bars'

export function ProgressPageContent({ user, data }: { user: ProgressUser; data: ProgressData }) {
  const t = useTranslations('progressPage')

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeading title={t('title')} />
      <Tabs defaultValue="overview" className="gap-8">
        <TabsList>
          {(['overview', 'skills', 'achievements', 'goals'] as const).map((tab) => (
            <TabsTrigger key={tab} value={tab}>{t(`tabs.${tab}`)}</TabsTrigger>
          ))}
        </TabsList>
        <TabsContent value="overview"><ProgressOverview user={user} data={data} /></TabsContent>
        <TabsContent value="skills" className="space-y-12">
          <SkillBars skills={data.skills} />
          <PronunciationTab userId={user.id} />
        </TabsContent>
        <TabsContent value="achievements"><AchievementsGrid achievements={data.achievements} /></TabsContent>
        <TabsContent value="goals"><GoalsSection userId={user.id} initialGoals={data.goals} /></TabsContent>
      </Tabs>
    </div>
  )
}
