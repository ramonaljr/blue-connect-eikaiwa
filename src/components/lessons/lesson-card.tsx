'use client'

import { useEffect, useState } from 'react'
import { useFormatter, useTranslations } from 'next-intl'
import { Star } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { buttonVariants } from '@/components/ui/button-variants'
import { Link } from '@/i18n/navigation'
import { cn } from '@/lib/utils'
import { CancelLessonDialog } from './cancel-lesson-dialog'

export interface LessonItem {
  id: string
  scheduled_at: string
  duration_minutes: number
  status: string
  learner_rating: number | null
  cancellation_reason: string | null
  credit_refund_amount: number | null
  tutor_id: string
  tutor: { display_name: string; avatar_url: string | null } | null
}

const MINUTE = 60_000

export function LessonCard({ lesson, variant }: { lesson: LessonItem; variant: 'upcoming' | 'past' | 'canceled' }) {
  const t = useTranslations('lessonsPage')
  const format = useFormatter()
  const [now, setNow] = useState(() => Date.now())
  const [cancelOpen, setCancelOpen] = useState(false)

  useEffect(() => {
    if (variant !== 'upcoming') return
    const interval = setInterval(() => setNow(Date.now()), MINUTE)
    return () => clearInterval(interval)
  }, [variant])

  const scheduledAt = new Date(lesson.scheduled_at)
  const minutesLeft = Math.floor((scheduledAt.getTime() - now) / MINUTE)
  const canJoin = variant === 'upcoming' && minutesLeft <= 5
  const [days, hours, minutes] = [Math.floor(minutesLeft / 1440), Math.floor((minutesLeft % 1440) / 60), minutesLeft % 60]
  const countdown = canJoin
    ? t('now')
    : days > 0
      ? t('inDays', { days, hours })
      : hours > 0
        ? t('inHours', { hours, minutes })
        : t('inMinutes', { minutes })
  const name = lesson.tutor?.display_name ?? t('tutor')
  const href = `/dashboard/lessons/${lesson.id}`

  return (
    <article className="flex flex-col gap-4 py-5 md:flex-row md:items-center">
      <div className="flex flex-1 items-center gap-4">
        <Avatar className="size-14">
          <AvatarImage src={lesson.tutor?.avatar_url ?? undefined} alt="" />
          <AvatarFallback className="bg-accent text-xl font-bold text-accent-foreground">{name.charAt(0)}</AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className="text-lg font-bold">
            {format.dateTime(scheduledAt, { month: 'long', day: 'numeric', weekday: 'short', hour: '2-digit', minute: '2-digit' })}
          </p>
          <p className="flex flex-wrap items-center gap-x-4 text-[0.9375rem] text-muted-foreground">
            <span>{name}</span>
            <span>{t('minutes', { count: lesson.duration_minutes })}</span>
            {variant === 'upcoming' && (
              <span suppressHydrationWarning className={cn('font-semibold', canJoin ? 'rounded-full bg-live px-3 py-0.5 text-live-foreground' : 'text-primary')}>
                {countdown}
              </span>
            )}
            {lesson.learner_rating != null && (
              <span role="img" aria-label={t('stars', { count: lesson.learner_rating })} className="flex">
                {Array.from({ length: 5 }, (_, i) => (
                  <Star key={i} className={cn('size-4', i < lesson.learner_rating! ? 'fill-primary text-primary' : 'text-border')} />
                ))}
              </span>
            )}
          </p>
          {variant === 'canceled' && (
            <p className="mt-1 text-[0.9375rem] text-muted-foreground">
              {t(lesson.credit_refund_amount === 1 ? 'refundFull' : lesson.credit_refund_amount === 0.5 ? 'refundHalf' : 'refundNone')}
              {lesson.cancellation_reason && <span className="ml-4">{t('reason', { reason: lesson.cancellation_reason })}</span>}
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {variant === 'upcoming' && (
          <>
            {!canJoin && <Button variant="ghost" size="lg" onClick={() => setCancelOpen(true)}>{t('cancel')}</Button>}
            <Link href={canJoin ? href : `${href}#prepare`} className={buttonVariants({ size: 'lg', variant: canJoin ? 'default' : 'outline' })}>
              {t(canJoin ? 'join' : 'prepare')}
            </Link>
          </>
        )}
        {variant === 'past' && (
          <>
            <Link href={href} className={buttonVariants({ variant: 'ghost', size: 'lg' })}>{t('notes')}</Link>
            {lesson.learner_rating == null && lesson.status === 'completed' && (
              <Link href={`${href}#review`} className={buttonVariants({ variant: 'outline', size: 'lg' })}>{t('review')}</Link>
            )}
          </>
        )}
        {variant !== 'upcoming' && (
          <Link href={`/dashboard/tutors/${lesson.tutor_id}`} className={buttonVariants({ variant: 'outline', size: 'lg' })}>{t('rebook')}</Link>
        )}
      </div>

      {variant === 'upcoming' && (
        <CancelLessonDialog lessonId={lesson.id} scheduledAt={lesson.scheduled_at} open={cancelOpen} onOpenChange={setCancelOpen} />
      )}
    </article>
  )
}
