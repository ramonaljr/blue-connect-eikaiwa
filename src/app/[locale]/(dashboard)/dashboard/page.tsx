import { redirect } from 'next/navigation'
import { HomeView } from '@/components/dashboard/home-view'
import { LevelUpChecker } from '@/components/dashboard/level-up-checker'
import { getAdaptivePath } from '@/lib/actions/adaptive-path'
import { getDailyMissions } from '@/lib/actions/missions'
import { requireAuth } from '@/lib/auth/guard'
import { fetchPublicProfiles } from '@/lib/public-profiles'
import { createClient } from '@/lib/supabase/server'

const DAY = 24 * 60 * 60 * 1000

export default async function DashboardPage() {
  const user = await requireAuth()
  if (!user.onboarding_completed) redirect('/dashboard/onboarding')

  const supabase = await createClient()
  const now = new Date()
  const timeZone = user.timezone || 'Asia/Tokyo'

  const [{ data: lesson }, { data: conversation }, { data: progress }, { data: ledger }, missions, path] = await Promise.all([
    supabase
      .from('lessons')
      .select('id, scheduled_at, duration_minutes, tutor_id')
      .eq('learner_id', user.id)
      .eq('status', 'scheduled')
      .gte('scheduled_at', now.toISOString())
      .order('scheduled_at')
      .limit(1)
      .maybeSingle(),
    supabase
      .from('ai_conversations')
      .select('title, scenario, mode')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from('learner_progress')
      .select('course:courses(id, title, title_ja)')
      .eq('user_id', user.id)
      .eq('status', 'in_progress')
      .order('updated_at', { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from('xp_ledger')
      .select('amount, created_at')
      .eq('user_id', user.id)
      .gte('created_at', new Date(now.getTime() - 7 * DAY).toISOString()),
    getDailyMissions(),
    getAdaptivePath(),
  ])

  const tutor = lesson && (await fetchPublicProfiles(supabase, [lesson.tutor_id])).get(lesson.tutor_id)
  const dayKey = new Intl.DateTimeFormat('en-CA', { timeZone })
  const today = dayKey.format(now)
  const entries: { amount: number; created_at: string }[] = ledger ?? []

  return (
    <>
      <HomeView
        name={user.display_name}
        timeZone={timeZone}
        now={now}
        xp={user.xp}
        streakDays={user.streak_days}
        todayXP={entries.filter((e) => dayKey.format(new Date(e.created_at)) === today).reduce((sum, e) => sum + e.amount, 0)}
        practisedAt={entries.map((e) => e.created_at)}
        lesson={lesson && { ...lesson, tutorName: tutor?.display_name ?? null }}
        course={(progress?.course as unknown as { id: string; title: string; title_ja: string | null } | null) ?? null}
        conversation={conversation && { topic: conversation.title ?? conversation.scenario, mode: conversation.mode }}
        missions={'data' in missions ? missions.data : []}
        recommendations={'data' in path ? path.data : []}
      />
      <LevelUpChecker currentLevel={user.level ?? Math.floor(user.xp / 1000) + 1} xp={user.xp} />
    </>
  )
}
