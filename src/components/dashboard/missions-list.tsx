'use client'

import { useState, useTransition } from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { Check } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { claimMissionReward, type DailyMission } from '@/lib/actions/missions'
import { cn } from '@/lib/utils'

export function MissionsList({ missions }: { missions: DailyMission[] }) {
  const t = useTranslations('home.missions')
  const locale = useLocale()
  const [claimed, setClaimed] = useState(() => new Set(missions.filter((m) => m.claimed).map((m) => m.id)))
  const [pending, startTransition] = useTransition()

  function claim(mission: DailyMission) {
    startTransition(async () => {
      const result = await claimMissionReward(mission.id)
      if ('error' in result) {
        toast.error(t('failed'))
        return
      }
      setClaimed((ids) => new Set(ids).add(mission.id))
      toast.success(t('claimedToast', { xp: mission.xpReward }))
    })
  }

  return (
    <ul className="divide-y divide-border">
      {missions.map((mission) => (
        <li key={mission.id} className="flex min-h-16 items-center gap-3 py-3">
          <span
            className={cn(
              'flex size-7 shrink-0 items-center justify-center rounded-full border-2',
              mission.completed ? 'border-primary bg-primary text-primary-foreground' : 'border-input'
            )}
          >
            {mission.completed && <Check className="size-4" strokeWidth={3} aria-hidden="true" />}
          </span>
          <span className="flex-1 font-medium">{locale === 'ja' ? mission.title_ja : mission.title}</span>
          {!mission.completed ? (
            <span className="text-muted-foreground tabular-nums">{mission.current}/{mission.target}</span>
          ) : claimed.has(mission.id) ? (
            <span className="text-sm text-muted-foreground">{t('claimed')}</span>
          ) : (
            <Button size="sm" disabled={pending} onClick={() => claim(mission)}>{t('claim', { xp: mission.xpReward })}</Button>
          )}
        </li>
      ))}
    </ul>
  )
}
