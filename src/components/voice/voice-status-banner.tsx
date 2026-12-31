'use client'

import { useTranslations } from 'next-intl'
import { AlertCircle, Loader2 } from 'lucide-react'
import type { VoiceNotice, VoiceStatus } from '@/hooks/use-voice-session'

interface VoiceStatusBannerProps {
  status: VoiceStatus
  notice: VoiceNotice | null
}

export function VoiceStatusBanner({ status, notice }: VoiceStatusBannerProps) {
  const t = useTranslations('aiVoice.errors')

  if (status === 'reconnecting') {
    return (
      <div
        role="status"
        className="flex items-center gap-2 bg-muted px-4 py-2 text-sm text-muted-foreground"
      >
        <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
        <span>{t('reconnecting')}</span>
      </div>
    )
  }

  if (!notice) return null

  return (
    <div
      role="alert"
      className="flex items-center gap-2 bg-destructive/10 px-4 py-2 text-sm text-destructive"
    >
      <AlertCircle className="h-4 w-4 shrink-0" />
      <span>{t(notice)}</span>
    </div>
  )
}
