import { getActiveGoals, getCompletedGoals } from '@/lib/actions/goals'
import { createClient } from '@/lib/supabase/server'
import type { Achievement, User } from '@/lib/types/database'

const DAY = 24 * 60 * 60 * 1000

export interface WeekTotals {
  days: number
  ai: number
  exercises: number
  lessons: number
}

export interface PracticeEntry {
  id: string
  type: 'chat' | 'voice' | 'exercise' | 'lesson'
  title: string | null
  score: number | null
  at: string
}

export function dayKeyFormatter(timeZone: string) {
  return new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' })
}

export async function getProgressData(user: User) {
  const supabase = await createClient()
  const now = Date.now()
  const since = (days: number) => new Date(now - days * DAY).toISOString()
  const timeZone = user.timezone || 'Asia/Tokyo'

  const [ledger, conversations, attempts, lessons, skills, achievements, unlocked, activeGoals, completedGoals] = await Promise.all([
    supabase.from('xp_ledger').select('amount, created_at').eq('user_id', user.id).gte('created_at', since(90)),
    supabase.from('ai_conversations').select('id, mode, title, scenario, created_at').eq('user_id', user.id).gte('created_at', since(90)).order('created_at', { ascending: false }),
    supabase.from('exercise_attempts').select('id, score, created_at').eq('user_id', user.id).gte('created_at', since(90)).order('created_at', { ascending: false }),
    supabase.from('lessons').select('id, scheduled_at').eq('learner_id', user.id).eq('status', 'completed').gte('scheduled_at', since(90)).order('scheduled_at', { ascending: false }),
    supabase.from('skill_profiles').select('grammar_accuracy, vocabulary_accuracy, listening_accuracy, pronunciation_accuracy, exercises_completed').eq('user_id', user.id).maybeSingle(),
    supabase.from('achievements').select('*').order('sort_order'),
    supabase.from('user_achievements').select('achievement_id, unlocked_at').eq('user_id', user.id),
    getActiveGoals(user.id),
    getCompletedGoals(user.id),
  ])

  const dayKey = dayKeyFormatter(timeZone)
  const xpByDay: Record<string, number> = {}
  for (const entry of ledger.data ?? []) {
    const key = dayKey.format(new Date(entry.created_at))
    xpByDay[key] = (xpByDay[key] ?? 0) + entry.amount
  }

  const count = (dates: string[], from: number, to: number) =>
    dates.filter((date) => {
      const age = (now - new Date(date).getTime()) / DAY
      return age >= from && age < to
    }).length
  const totals = (from: number, to: number): WeekTotals => ({
    days: Array.from({ length: to - from }, (_, i) => dayKey.format(new Date(now - (from + i) * DAY))).filter((key) => xpByDay[key]).length,
    ai: count((conversations.data ?? []).map((c) => c.created_at), from, to),
    exercises: count((attempts.data ?? []).map((a) => a.created_at), from, to),
    lessons: count((lessons.data ?? []).map((l) => l.scheduled_at), from, to),
  })

  const recent: PracticeEntry[] = [
    ...(conversations.data ?? []).map((c) => ({ id: c.id, type: c.mode === 'text_chat' ? ('chat' as const) : ('voice' as const), title: c.title ?? c.scenario, score: null, at: c.created_at })),
    ...(attempts.data ?? []).map((a) => ({ id: a.id, type: 'exercise' as const, title: null, score: Math.round(a.score), at: a.created_at })),
    ...(lessons.data ?? []).map((l) => ({ id: l.id, type: 'lesson' as const, title: null, score: null, at: l.scheduled_at })),
  ]
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, 10)

  const unlockedAt = new Map((unlocked.data ?? []).map((row) => [row.achievement_id, row.unlocked_at as string]))
  const goals = [...activeGoals, ...completedGoals]

  return {
    timeZone,
    xpByDay,
    thisWeek: totals(0, 7),
    lastWeek: totals(7, 14),
    recent,
    skills: skills.data?.exercises_completed
      ? {
          grammar: Math.round(skills.data.grammar_accuracy),
          vocabulary: Math.round(skills.data.vocabulary_accuracy),
          listening: Math.round(skills.data.listening_accuracy),
          pronunciation: Math.round(skills.data.pronunciation_accuracy),
        }
      : null,
    achievements: ((achievements.data ?? []) as Achievement[]).map((a) => ({ ...a, unlockedAt: unlockedAt.get(a.id) ?? null })),
    // A goal reached this week is in both lists.
    goals: [...new Map(goals.map((goal) => [goal.id, goal])).values()],
  }
}

export type ProgressData = Awaited<ReturnType<typeof getProgressData>>
