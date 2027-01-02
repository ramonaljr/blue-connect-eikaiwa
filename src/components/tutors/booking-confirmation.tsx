'use client'

import { useLocale, useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'
import { Button } from '@/components/ui/button'
import { buttonVariants } from '@/components/ui/button-variants'
import { CheckCircle2, Calendar, Clock, User } from 'lucide-react'

interface BookingConfirmationProps {
  lessonId: string
  tutorName: string
  scheduledAt: string
  duration: number
}

function generateICS(params: {
  title: string
  start: Date
  durationMinutes: number
  description: string
}): string {
  const end = new Date(params.start.getTime() + params.durationMinutes * 60 * 1000)
  const format = (d: Date) =>
    d.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z'

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Blue Connect Eikaiwa//EN',
    'BEGIN:VEVENT',
    `DTSTART:${format(params.start)}`,
    `DTEND:${format(end)}`,
    `SUMMARY:${params.title}`,
    `DESCRIPTION:${params.description}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n')
}

function downloadICS(content: string, filename: string) {
  const blob = new Blob([content], { type: 'text/calendar' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export function BookingConfirmation({
  lessonId,
  tutorName,
  scheduledAt,
  duration,
}: BookingConfirmationProps) {
  const t = useTranslations('tutorProfile.confirmation')
  const locale = useLocale()
  const intlLocale = locale === 'ja' ? 'ja-JP' : 'en-US'

  const startDate = new Date(scheduledAt)

  const formattedDate = startDate.toLocaleDateString(intlLocale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long',
    timeZone: 'Asia/Tokyo',
  })

  const formattedTime = startDate.toLocaleTimeString(intlLocale, {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Tokyo',
  })

  function handleDownloadICS() {
    const icsContent = generateICS({
      title: t('icsTitle', { tutorName }),
      start: startDate,
      durationMinutes: duration,
      description: t('icsDescription', { tutorName, duration }),
    })
    downloadICS(icsContent, `lesson-${lessonId}.ics`)
  }

  return (
    <div className="mx-auto max-w-md rounded-xl border border-border bg-card p-6 text-center shadow-sm">
      <div className="mb-4 flex justify-center">
        <CheckCircle2 className="h-16 w-16 text-success" />
      </div>

      <h2 className="mb-2 text-2xl font-bold text-foreground">{t('title')}</h2>
      <p className="mb-6 text-sm text-muted-foreground">{t('subtitle')}</p>

      <div className="mb-6 space-y-3 rounded-lg bg-muted/50 p-4 text-left text-sm">
        <div className="flex items-center gap-2">
          <User className="h-4 w-4 text-muted-foreground" />
          <span className="text-muted-foreground">{t('tutorLabel')}</span>
          <span className="font-medium text-foreground">{tutorName}</span>
        </div>
        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-muted-foreground" />
          <span className="text-muted-foreground">{t('dateLabel')}</span>
          <span className="font-medium text-foreground tabular-nums">{formattedDate}</span>
        </div>
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 text-muted-foreground" />
          <span className="text-muted-foreground">{t('timeLabel')}</span>
          <span className="font-medium text-foreground tabular-nums">
            {t('timeValue', { time: formattedTime, duration })}
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <Button onClick={handleDownloadICS} variant="outline" className="w-full">
          <Calendar className="h-4 w-4" />
          {t('addToCalendar')}
        </Button>
        <Link href="/dashboard/lessons" className={buttonVariants({ className: 'w-full' })}>
          {t('viewLessons')}
        </Link>
      </div>
    </div>
  )
}
