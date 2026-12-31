import { createClient } from '@/lib/supabase/server'
import { requireTutor } from '@/lib/auth/guard'
import { fetchPublicProfiles } from '@/lib/public-profiles'
import { getTutorEarnings } from '@/lib/actions/payouts'
import { TutorPayoutsCard } from '@/components/tutors/tutor-payouts-card'
import { getFormatter, getTranslations } from 'next-intl/server'
import { EmptyState } from '@/components/layout/empty-state'
import { PageHeading } from '@/components/layout/page-heading'

async function getTutorStats(userId: string) {
  const supabase = await createClient()

  const { data: profile } = await supabase
    .from('tutor_profiles')
    .select('average_rating, total_lessons')
    .eq('user_id', userId)
    .single()

  const todayStart = new Date()
  todayStart.setHours(0, 0, 0, 0)
  const todayEnd = new Date()
  todayEnd.setHours(23, 59, 59, 999)

  const { data: lessonRows } = await supabase
    .from('lessons')
    .select('id, scheduled_at, duration_minutes, status, learner_id')
    .eq('tutor_id', userId)
    .gte('scheduled_at', todayStart.toISOString())
    .lte('scheduled_at', todayEnd.toISOString())
    .in('status', ['scheduled', 'in_progress'])
    .order('scheduled_at', { ascending: true })

  // Merge learner display info from public_profiles.
  const learners = await fetchPublicProfiles(supabase, (lessonRows ?? []).map((l) => l.learner_id))
  const todayLessons = (lessonRows ?? []).map((l) => ({
    ...l,
    learner: learners.get(l.learner_id) ?? null,
  }))

  return {
    averageRating: profile?.average_rating ?? 0,
    totalLessons: profile?.total_lessons ?? 0,
    todayLessonsCount: todayLessons.length,
    todayLessons,
  }
}

export default async function TutorDashboardPage() {
  const user = await requireTutor()
  const [stats, earnings, t, format] = await Promise.all([
    getTutorStats(user.id), getTutorEarnings(), getTranslations('tutorArea'), getFormatter(),
  ])

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeading title={t('title')} />
      <div className="grid gap-8 lg:grid-cols-[1.5fr_1fr] lg:items-start">
        {stats.todayLessons.length === 0 ? (
          <EmptyState title={t('none')} body={t('noneBody')} />
        ) : (
          <ul className="divide-y divide-border border-y border-border">
            {stats.todayLessons.map((lesson) => (
              <li key={lesson.id} className="flex items-baseline gap-6 py-5">
                <time dateTime={lesson.scheduled_at} className="text-2xl font-bold tabular-nums">
                  {format.dateTime(new Date(lesson.scheduled_at), { timeZone: user.timezone || 'Asia/Tokyo', hour: '2-digit', minute: '2-digit' })}
                </time>
                <span className="flex-1 text-lg font-medium">{lesson.learner?.display_name ?? t('learner')}</span>
                <span className="text-muted-foreground">{t('minutes', { count: lesson.duration_minutes })}</span>
              </li>
            ))}
          </ul>
        )}
        <div className="space-y-6">
          <TutorPayoutsCard {...earnings} />
          <dl className="divide-y divide-border border-y border-border text-base">
            <div className="flex items-baseline justify-between py-3">
              <dt className="text-muted-foreground">{t('total')}</dt>
              <dd className="text-xl font-bold tabular-nums">{stats.totalLessons}</dd>
            </div>
            <div className="flex items-baseline justify-between py-3">
              <dt className="text-muted-foreground">{t('rating')}</dt>
              <dd className="text-xl font-bold tabular-nums">{stats.totalLessons > 0 ? stats.averageRating.toFixed(1) : t('noRating')}</dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  )
}
