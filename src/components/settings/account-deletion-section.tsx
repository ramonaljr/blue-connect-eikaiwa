'use client'

import { useState } from 'react'
import { useFormatter, useTranslations } from 'next-intl'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { cancelAccountDeletion, requestAccountDeletion } from '@/lib/actions/account-deletion'

export function AccountDeletionSection({ scheduledFor: initial }: { scheduledFor: string | null }) {
  const t = useTranslations('settings.account')
  const format = useFormatter()
  const [scheduledFor, setScheduledFor] = useState(initial)
  const [open, setOpen] = useState(false)
  const [confirmText, setConfirmText] = useState('')
  const [loading, setLoading] = useState(false)

  function closeDialog() {
    setOpen(false)
    setConfirmText('')
  }

  async function handleDelete() {
    setLoading(true)
    try {
      const result = await requestAccountDeletion()
      if (result.error !== undefined) {
        toast.error(t(`deleteErrors.${result.error}`))
        return
      }
      setScheduledFor(result.scheduledFor)
      closeDialog()
    } catch {
      toast.error(t('deleteErrors.failed'))
    } finally {
      setLoading(false)
    }
  }

  async function handleCancel() {
    setLoading(true)
    try {
      const result = await cancelAccountDeletion()
      if (result.error !== undefined) {
        toast.error(t(`deleteErrors.${result.error}`))
        return
      }
      setScheduledFor(null)
      toast.success(t('deleteCanceled'))
    } catch {
      toast.error(t('deleteErrors.failed'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-3 rounded-lg border border-destructive/50 p-4">
      <h3 className="text-sm font-medium text-destructive">{t('deleteAccount')}</h3>
      {scheduledFor ? (
        <>
          <p className="text-sm">
            {t('deleteScheduled', {
              date: format.dateTime(new Date(scheduledFor), {
                dateStyle: 'long',
                timeZone: 'Asia/Tokyo',
              }),
            })}
          </p>
          <Button variant="outline" size="sm" onClick={handleCancel} disabled={loading}>
            {t('deleteCancel')}
          </Button>
        </>
      ) : (
        <>
          <p className="text-sm text-muted-foreground">{t('deleteWarning')}</p>
          <Dialog open={open} onOpenChange={(next) => (next ? setOpen(true) : closeDialog())}>
            <DialogTrigger render={<Button variant="destructive" size="sm" />}>
              {t('deleteButton')}
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{t('deleteAccount')}</DialogTitle>
                <DialogDescription>{t('deleteConfirm')}</DialogDescription>
              </DialogHeader>
              <Input
                aria-label={t('deleteConfirm')}
                placeholder="DELETE"
                value={confirmText}
                onChange={(e) => setConfirmText(e.target.value)}
              />
              <DialogFooter>
                <Button
                  variant="destructive"
                  onClick={handleDelete}
                  disabled={confirmText !== 'DELETE' || loading}
                >
                  {t('deleteSchedule')}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </>
      )}
    </div>
  )
}
