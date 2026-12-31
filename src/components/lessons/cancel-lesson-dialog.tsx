'use client'

import { useState, useTransition, useMemo } from 'react'
import { useTranslations } from 'next-intl'
import { useRouter } from '@/i18n/navigation'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { cancelLesson } from '@/lib/actions/lessons'

interface CancelLessonDialogProps {
  lessonId: string
  scheduledAt: string
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function CancelLessonDialog({
  lessonId,
  scheduledAt,
  open,
  onOpenChange,
}: CancelLessonDialogProps) {
  const t = useTranslations('cancelLesson')
  const [reason, setReason] = useState('')
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  const [mountTime] = useState(() => Date.now())
  const hoursUntil = useMemo(() => {
    return (new Date(scheduledAt).getTime() - mountTime) / (1000 * 60 * 60)
  }, [scheduledAt, mountTime])

  const refund = hoursUntil >= 24 ? 'full' : hoursUntil >= 2 ? 'half' : 'none'

  function handleCancel() {
    setError(null)
    startTransition(async () => {
      const result = await cancelLesson(lessonId, reason || undefined)
      if (result.error) {
        setError(t('failed'))
      } else {
        onOpenChange(false)
        setReason('')
        router.refresh()
      }
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t('title')}</DialogTitle>
          <DialogDescription>
            {t('note')}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <p className={refund === 'none' ? 'font-semibold text-destructive' : 'font-semibold'}>{t(refund)}</p>

          <div>
            <label
              htmlFor="cancel-reason"
              className="mb-1.5 block text-sm font-medium"
            >
              {t('reason')}
            </label>
            <Textarea
              id="cancel-reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={3}
            />
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {t('back')}
          </Button>
          <Button
            variant="destructive"
            onClick={handleCancel}
            disabled={isPending}
          >
            {isPending ? t('working') : t('confirm')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
