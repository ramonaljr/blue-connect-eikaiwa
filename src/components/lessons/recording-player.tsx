'use client'

import { useFormatter, useTranslations } from 'next-intl'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { buttonVariants } from '@/components/ui/button-variants'
import { Video, Download } from 'lucide-react'

interface RecordingPlayerProps {
  recordingUrl: string
  lessonDate: string
  tutorName: string
}

export function RecordingPlayer({ recordingUrl, lessonDate, tutorName }: RecordingPlayerProps) {
  const t = useTranslations('lessonRoom.recording')
  const format = useFormatter()
  const formattedDate = format.dateTime(new Date(lessonDate), {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })

  return (
    <Card className="border-border bg-card">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base text-foreground">
          <Video className="h-5 w-5 text-primary" />
          {t('title')}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="aspect-video overflow-hidden rounded-lg bg-ink">
          <video
            src={recordingUrl}
            controls
            className="h-full w-full"
          >
            {t('unsupported')}
          </video>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground tabular-nums">
          <span>{t('caption', { tutor: tutorName, date: formattedDate })}</span>
          <a href={recordingUrl} download className={buttonVariants({ variant: 'outline', size: 'sm' })}>
            <Download className="mr-1 h-3 w-3" /> {t('download')}
          </a>
        </div>
      </CardContent>
    </Card>
  )
}
