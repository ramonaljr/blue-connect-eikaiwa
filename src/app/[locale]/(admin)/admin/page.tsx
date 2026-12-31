import { createClient } from '@/lib/supabase/server'
import { getFormatter, getTranslations } from 'next-intl/server'
import { PageHeading } from '@/components/layout/page-heading'

async function getAdminStats() {
  const supabase = await createClient()

  const [usersResult, tutorsResult, lessonsResult, coursesResult] =
    await Promise.all([
      supabase.from('users').select('*', { count: 'exact', head: true }),
      supabase.from('tutor_profiles').select('*', { count: 'exact', head: true }),
      supabase.from('lessons').select('*', { count: 'exact', head: true }),
      supabase.from('courses').select('*', { count: 'exact', head: true }),
    ])

  return {
    users: usersResult.count ?? 0,
    tutors: tutorsResult.count ?? 0,
    lessons: lessonsResult.count ?? 0,
    courses: coursesResult.count ?? 0,
  }
}

export default async function AdminDashboardPage() {
  const [stats, t, format] = await Promise.all([getAdminStats(), getTranslations('adminArea'), getFormatter()])

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeading title={t('title')} />
      <dl className="grid grid-cols-2 gap-x-8 lg:grid-cols-4">
        {(['users', 'tutors', 'lessons', 'courses'] as const).map((key) => (
          <div key={key} className="border-t border-border py-5">
            <dt className="text-base text-muted-foreground">{t(key)}</dt>
            <dd className="mt-1 text-4xl font-bold tabular-nums">{format.number(stats[key])}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
