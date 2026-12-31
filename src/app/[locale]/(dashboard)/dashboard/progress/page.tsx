import { ProgressPageContent } from '@/components/progress/progress-page-content'
import { requireAuth } from '@/lib/auth/guard'
import { getProgressData } from '@/lib/progress-data'

export default async function ProgressPage() {
  const user = await requireAuth()
  const data = await getProgressData(user)

  return (
    <ProgressPageContent
      user={{ id: user.id, xp: user.xp, streakDays: user.streak_days, longestStreak: user.longest_streak, englishLevel: user.english_level }}
      data={data}
    />
  )
}
