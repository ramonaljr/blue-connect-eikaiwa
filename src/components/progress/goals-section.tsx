'use client'

import { useState, useEffect, useTransition } from 'react'
import { useTranslations } from 'next-intl'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger } from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { ChevronDown, ChevronUp, Trash2 } from 'lucide-react'
import { getActiveGoals, suggestGoals, createGoal, deleteGoal } from '@/lib/actions/goals'
import type { UserGoal } from '@/lib/types/database'

export interface GoalsSectionProps {
  userId: string
  initialGoals: UserGoal[]
}

const GOAL_TYPES = ['study_days', 'exercises', 'voice_sessions', 'ai_chats', 'lessons'] as const
type GoalType = (typeof GOAL_TYPES)[number]

const PERIODS = ['weekly', 'monthly'] as const

export function GoalsSection({ userId, initialGoals }: GoalsSectionProps) {
  const t = useTranslations('goalsPage')
  const [goals, setGoals] = useState<UserGoal[]>(initialGoals)
  const [suggestions, setSuggestions] = useState<Awaited<ReturnType<typeof suggestGoals>>>([])
  const [showCompleted, setShowCompleted] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [isPending, startTransition] = useTransition()

  // Custom goal form state
  const [customTitle, setCustomTitle] = useState('')
  const [customTarget, setCustomTarget] = useState('')
  const [customType, setCustomType] = useState<GoalType>('study_days')
  const [customPeriod, setCustomPeriod] = useState<'weekly' | 'monthly'>('weekly')

  const activeGoals = goals.filter((g) => !g.completed_at)
  const completedGoals = goals.filter((g) => g.completed_at)

  // Fetch suggestions when dialog opens
  useEffect(() => {
    if (dialogOpen) {
      suggestGoals(userId).then(setSuggestions)
    }
  }, [dialogOpen, userId])

  const handleCreateFromSuggestion = (suggestion: (typeof suggestions)[number]) => {
    startTransition(async () => {
      const result = await createGoal({
        title: t(`suggest.${suggestion.goalType as GoalType}`, { count: suggestion.targetValue }),
        targetValue: suggestion.targetValue,
        goalType: suggestion.goalType,
        period: suggestion.period,
      })
      if (result.success) {
        const updated = await getActiveGoals(userId)
        setGoals(updated)
        setDialogOpen(false)
      } else {
        toast.error(t('failed'))
      }
    })
  }

  const handleCreateCustom = () => {
    if (!customTitle.trim() || !customTarget) return
    startTransition(async () => {
      const result = await createGoal({
        title: customTitle,
        targetValue: parseInt(customTarget, 10),
        goalType: customType,
        period: customPeriod,
      })
      if (result.success) {
        const updated = await getActiveGoals(userId)
        setGoals(updated)
        setCustomTitle('')
        setCustomTarget('')
        setDialogOpen(false)
      } else {
        toast.error(t('failed'))
      }
    })
  }

  const handleDelete = (goalId: string) => {
    startTransition(async () => {
      const result = await deleteGoal(goalId)
      if (result.success) {
        setGoals((prev) => prev.filter((g) => g.id !== goalId))
      }
    })
  }

  return (
    <section className="max-w-2xl text-base">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-xl font-bold md:text-2xl">{t('title')}</h2>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger render={<Button size="lg">{t('add')}</Button>} />
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>{t('new')}</DialogTitle>
            </DialogHeader>

            {/* Suggestions */}
            {suggestions.length > 0 && (
              <div className="space-y-2">
                <p className="font-semibold">{t('suggested')}</p>
                <div className="space-y-1.5">
                  {suggestions.map((s, i) => (
                    <button
                      key={i}
                      onClick={() => handleCreateFromSuggestion(s)}
                      disabled={isPending}
                      type="button"
                      className="w-full rounded-xl border border-border px-4 py-3 text-left text-base font-medium transition-colors hover:bg-accent disabled:opacity-50"
                    >
                      {t(`suggest.${s.goalType as GoalType}`, { count: s.targetValue })}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Custom goal form */}
            <div className="space-y-3 border-t pt-3">
              <p className="font-semibold">{t('custom')}</p>
              <div className="space-y-2">
                <Label htmlFor="goal-title">{t('name')}</Label>
                <Input
                  id="goal-title"
                  placeholder={t('namePlaceholder')}
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label htmlFor="goal-target">{t('target')}</Label>
                  <Input
                    id="goal-target"
                    type="number"
                    min={1}
                    placeholder="10"
                    value={customTarget}
                    onChange={(e) => setCustomTarget(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>{t('type')}</Label>
                  <Select value={customType} onValueChange={(v) => v && setCustomType(v as GoalType)}>
                    <SelectTrigger>
                      {t(`types.${customType}`)}
                    </SelectTrigger>
                    <SelectContent>
                      {GOAL_TYPES.map((type) => (
                        <SelectItem key={type} value={type}>{t(`types.${type}`)}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>{t('period')}</Label>
                <Select value={customPeriod} onValueChange={(v) => setCustomPeriod(v as 'weekly' | 'monthly')}>
                  <SelectTrigger>
                    {t(`periods.${customPeriod}`)}
                  </SelectTrigger>
                  <SelectContent>
                    {PERIODS.map((period) => (
                      <SelectItem key={period} value={period}>{t(`periods.${period}`)}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button
                onClick={handleCreateCustom}
                disabled={isPending || !customTitle.trim() || !customTarget}
                className="w-full"
              >
                {t('create')}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="space-y-5">
        {/* Active goals */}
        {activeGoals.length === 0 && (
          <p className="rounded-[2rem] bg-secondary px-6 py-10 text-xl font-bold">{t('empty')}</p>
        )}

        {activeGoals.map((goal) => {
          const pct = goal.target_value > 0 ? (goal.current_value / goal.target_value) * 100 : 0
          return (
            <div key={goal.id} className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-medium truncate mr-2">{goal.title}</span>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-muted-foreground tabular-nums">
                    {goal.current_value}/{goal.target_value}
                  </span>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={t('delete', { title: goal.title })}
                    className="text-muted-foreground hover:text-destructive"
                    onClick={() => handleDelete(goal.id)}
                    disabled={isPending}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </div>
              <Progress value={pct} className="h-2" />
            </div>
          )
        })}

        {/* Completed goals */}
        {completedGoals.length > 0 && (
          <div className="border-t pt-3">
            <button
              onClick={() => setShowCompleted(!showCompleted)}
              className="flex w-full items-center justify-between text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              <span>{t('done', { count: completedGoals.length })}</span>
              {showCompleted ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </button>

            {showCompleted && (
              <div className="mt-3 space-y-3">
                {completedGoals.map((goal) => (
                  <div key={goal.id} className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-medium truncate mr-2">{goal.title}</span>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-muted-foreground tabular-nums">
                          {goal.current_value}/{goal.target_value}
                        </span>
                      </div>
                    </div>
                    <Progress value={100} className="h-2" />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  )
}
