'use client'

import { useState, useMemo } from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ChevronLeft, ChevronRight, Clock } from 'lucide-react'
import type { TutorAvailability } from '@/lib/types/database'

interface TutorScheduleProps {
  availability: TutorAvailability[]
  bookedLessons: Array<{ scheduled_at: string; duration_minutes: number }>
  tutorId: string
  learnerTimezone: string
}

const DAY_KEYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const
const SLOT_START_HOUR = 8
const SLOT_END_HOUR = 22

function getWeekStart(date: Date): Date {
  const d = new Date(date)
  const day = d.getDay()
  // Monday = 0 offset, Sunday = 6 offset
  const diff = day === 0 ? 6 : day - 1
  d.setDate(d.getDate() - diff)
  d.setHours(0, 0, 0, 0)
  return d
}

function formatDateHeader(date: Date, timezone: string, intlLocale: string): string {
  return date.toLocaleString(intlLocale, {
    month: 'numeric',
    day: 'numeric',
    timeZone: timezone,
  })
}

function getDateForDayOfWeek(weekStart: Date, dayIndex: number): Date {
  const d = new Date(weekStart)
  d.setDate(d.getDate() + dayIndex)
  return d
}

export function TutorSchedule({
  availability,
  bookedLessons,
  tutorId,
  learnerTimezone,
}: TutorScheduleProps) {
  const t = useTranslations('tutorProfile.schedule')
  const locale = useLocale()
  const intlLocale = locale === 'ja' ? 'ja-JP' : 'en-US'

  const [weekOffset, setWeekOffset] = useState(0)
  const [duration, setDuration] = useState<25 | 50>(25)

  const [now] = useState(() => new Date())
  const currentWeekStart = useMemo(() => {
    const ws = getWeekStart(now)
    ws.setDate(ws.getDate() + weekOffset * 7)
    return ws
  }, [now, weekOffset])

  // Generate all 30-min time slot labels
  const timeSlots = useMemo(() => {
    const slots: string[] = []
    for (let h = SLOT_START_HOUR; h < SLOT_END_HOUR; h++) {
      slots.push(`${String(h).padStart(2, '0')}:00`)
      slots.push(`${String(h).padStart(2, '0')}:30`)
    }
    return slots
  }, [])

  // Build a set of booked time slots (ISO strings rounded to 30-min blocks)
  const bookedSet = useMemo(() => {
    const set = new Set<string>()
    for (const lesson of bookedLessons) {
      const start = new Date(lesson.scheduled_at)
      const blocks = Math.ceil(lesson.duration_minutes / 30)
      for (let i = 0; i < blocks; i++) {
        const blockTime = new Date(start.getTime() + i * 30 * 60 * 1000)
        set.add(blockTime.toISOString())
      }
    }
    return set
  }, [bookedLessons])

  // For each day column and time row, determine slot state
  const getSlotState = (dayIndex: number, timeSlot: string): 'available' | 'booked' | 'unavailable' | 'past' => {
    const date = getDateForDayOfWeek(currentWeekStart, dayIndex)
    const [hours, minutes] = timeSlot.split(':').map(Number)
    date.setHours(hours, minutes, 0, 0)

    // Check if slot is in the past
    if (date < now) return 'past'

    // Check availability: day_of_week is 0=Sunday, 1=Monday, etc. in DB
    // Our dayIndex: 0=Mon, 1=Tue, ..., 6=Sun
    const dbDayOfWeek = dayIndex === 6 ? 0 : dayIndex + 1

    const isAvailable = availability.some((a) => {
      if (a.day_of_week !== dbDayOfWeek) return false
      // Convert tutor's availability times to compare
      // a.start_time / a.end_time are "HH:MM" format in the tutor's timezone
      // For simplicity, compare the time strings directly
      const slotTime = timeSlot
      return slotTime >= a.start_time.slice(0, 5) && slotTime < a.end_time.slice(0, 5)
    })

    if (!isAvailable) return 'unavailable'

    // Check if booked - need to check all blocks for the selected duration
    const blocksNeeded = duration / 30
    for (let i = 0; i < blocksNeeded; i++) {
      const checkTime = new Date(date.getTime() + i * 30 * 60 * 1000)
      if (bookedSet.has(checkTime.toISOString())) return 'booked'
    }

    // Also check that all required blocks are within availability
    if (duration === 50) {
      const nextSlotMinutes = hours * 60 + minutes + 30
      const nextTimeSlot = `${String(Math.floor(nextSlotMinutes / 60)).padStart(2, '0')}:${String(nextSlotMinutes % 60).padStart(2, '0')}`
      const nextAvailable = availability.some((a) => {
        if (a.day_of_week !== dbDayOfWeek) return false
        return nextTimeSlot >= a.start_time.slice(0, 5) && nextTimeSlot < a.end_time.slice(0, 5)
      })
      if (!nextAvailable) return 'unavailable'
    }

    return 'available'
  }

  const getSlotISOString = (dayIndex: number, timeSlot: string): string => {
    const date = getDateForDayOfWeek(currentWeekStart, dayIndex)
    const [hours, minutes] = timeSlot.split(':').map(Number)
    date.setHours(hours, minutes, 0, 0)
    return date.toISOString()
  }

  const weekLabel = useMemo(() => {
    const start = new Date(currentWeekStart)
    const end = new Date(currentWeekStart)
    end.setDate(end.getDate() + 6)
    return `${formatDateHeader(start, learnerTimezone, intlLocale)} - ${formatDateHeader(end, learnerTimezone, intlLocale)}`
  }, [currentWeekStart, learnerTimezone, intlLocale])

  return (
    <Card className="border-border bg-card">
      <CardHeader>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <CardTitle className="flex items-center gap-2 text-lg text-foreground">
            <Clock className="h-5 w-5" />
            {t('title')}
          </CardTitle>

          {/* Duration toggle */}
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">{t('durationLabel')}</span>
            <div className="flex gap-1">
              <Button
                size="sm"
                variant={duration === 25 ? 'default' : 'outline'}
                onClick={() => setDuration(25)}
                className="tabular-nums"
              >
                {t('minutes', { count: 25 })}
              </Button>
              <Button
                size="sm"
                variant={duration === 50 ? 'default' : 'outline'}
                onClick={() => setDuration(50)}
                className="tabular-nums"
              >
                {t('minutes', { count: 50 })}
              </Button>
            </div>
          </div>
        </div>

        {/* Week navigation */}
        <div className="flex items-center justify-between pt-2">
          <Button
            variant="outline"
            size="sm"
            disabled={weekOffset <= 0}
            onClick={() => setWeekOffset((o) => Math.max(0, o - 1))}
          >
            <ChevronLeft className="mr-1 h-4 w-4" />
            {t('prevWeek')}
          </Button>
          <span className="text-sm font-medium text-foreground tabular-nums">{weekLabel}</span>
          <Button
            variant="outline"
            size="sm"
            disabled={weekOffset >= 3}
            onClick={() => setWeekOffset((o) => Math.min(3, o + 1))}
          >
            {t('nextWeek')}
            <ChevronRight className="ml-1 h-4 w-4" />
          </Button>
        </div>
      </CardHeader>

      <CardContent>
        {/* Legend */}
        <div className="mb-4 flex flex-wrap gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <span className="inline-block h-3 w-3 rounded border border-success/40 bg-success/10" />
            {t('legendAvailable')}
          </span>
          <span className="flex items-center gap-1">
            <span className="inline-block h-3 w-3 rounded border border-border bg-muted" />
            {t('legendBooked')}
          </span>
          <span className="flex items-center gap-1">
            <span className="inline-block h-3 w-3 rounded border border-border bg-card" />
            {t('legendUnavailable')}
          </span>
        </div>

        {/* Schedule grid */}
        <div className="overflow-x-auto">
          <div className="min-w-[640px]">
            {/* Day headers */}
            <div className="mb-2 grid grid-cols-[60px_repeat(7,1fr)] gap-px border-b border-border pb-2">
              <div />
              {DAY_KEYS.map((dayKey, i) => {
                const date = getDateForDayOfWeek(currentWeekStart, i)
                const isToday = date.toDateString() === now.toDateString()
                return (
                  <div key={dayKey} className="text-center">
                    <div className={`text-sm font-medium ${isToday ? 'text-primary' : 'text-foreground'}`}>
                      {t(`days.${dayKey}`)}
                    </div>
                    <div className={`text-xs tabular-nums ${isToday ? 'font-medium text-primary' : 'text-muted-foreground'}`}>
                      {formatDateHeader(date, learnerTimezone, intlLocale)}
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Time rows */}
            <div className="space-y-px">
              {timeSlots.map((slot) => (
                <div key={slot} className="grid grid-cols-[60px_repeat(7,1fr)] gap-px">
                  <div className="flex items-center justify-end pr-2 text-xs text-muted-foreground tabular-nums">
                    {slot}
                  </div>
                  {DAY_KEYS.map((_, dayIndex) => {
                    const state = getSlotState(dayIndex, slot)
                    const isoString = getSlotISOString(dayIndex, slot)

                    if (state === 'available') {
                      return (
                        <Link
                          key={dayIndex}
                          href={`/dashboard/tutors/${tutorId}?book=true&time=${encodeURIComponent(isoString)}&duration=${duration}`}
                          className="flex h-7 cursor-pointer items-center justify-center rounded border border-success/40 bg-success/10 text-xs text-success tabular-nums transition-colors hover:bg-success/20"
                        >
                          {slot}
                        </Link>
                      )
                    }

                    if (state === 'booked') {
                      return (
                        <div
                          key={dayIndex}
                          className="flex h-7 items-center justify-center rounded border border-border bg-muted text-xs text-muted-foreground"
                        >
                          -
                        </div>
                      )
                    }

                    if (state === 'past') {
                      return (
                        <div
                          key={dayIndex}
                          className="flex h-7 items-center justify-center rounded bg-card text-xs text-muted-foreground/40"
                        />
                      )
                    }

                    // unavailable
                    return (
                      <div
                        key={dayIndex}
                        className="flex h-7 items-center justify-center rounded bg-card text-xs text-muted-foreground/20"
                      />
                    )
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>

        <p className="mt-4 text-xs text-muted-foreground">
          {t('timezone', { timezone: learnerTimezone })}
        </p>
      </CardContent>
    </Card>
  )
}
