'use client'

import { useFormatter, useTranslations } from 'next-intl'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'

interface LevelUpModalProps {
  open: boolean
  onClose: () => void
  newLevel: number
  xp: number
}

export function LevelUpModal({ open, onClose, newLevel, xp }: LevelUpModalProps) {
  const t = useTranslations('levelUp')
  const format = useFormatter()

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="p-8 text-center sm:max-w-md">
        <p aria-hidden="true" className="bridge-land mx-auto flex size-28 items-center justify-center rounded-full bg-primary text-6xl font-extrabold text-primary-foreground tabular-nums">
          {newLevel}
        </p>
        <DialogTitle className="mt-3 text-2xl font-bold">{t('title', { level: newLevel })}</DialogTitle>
        <DialogDescription className="text-base">{t('body', { xp: format.number(xp) })}</DialogDescription>
        <Button size="xl" className="mt-3" onClick={onClose}>{t('close')}</Button>
      </DialogContent>
    </Dialog>
  )
}
