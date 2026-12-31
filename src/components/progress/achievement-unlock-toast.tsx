'use client'

import { toast } from 'sonner'
import { Trophy } from 'lucide-react'

export function showAchievementUnlockToast(achievement: {
  title_ja: string
  icon: string
  xp_reward: number
}) {
  toast.custom(
    () => (
      <div className="flex items-center gap-3 rounded-lg border border-border bg-card p-4 shadow-lg">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent">
          <Trophy className="h-5 w-5 text-primary" />
        </div>
        <div className="min-w-0">
          <p className="font-semibold text-sm truncate">
            {'🏆 '}{achievement.title_ja}
          </p>
          <p className="text-sm text-muted-foreground">
            +{achievement.xp_reward} XP
          </p>
        </div>
      </div>
    ),
    { duration: 5000 }
  )
}
