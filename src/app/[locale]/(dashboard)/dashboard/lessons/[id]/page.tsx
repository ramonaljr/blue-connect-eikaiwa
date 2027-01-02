import { requireAuth } from '@/lib/auth/guard'
import { createClient } from '@/lib/supabase/server'
import { fetchPublicProfiles } from '@/lib/public-profiles'
import { notFound } from 'next/navigation'
import { getFormatter, getTranslations } from 'next-intl/server'
import { PageHeading } from '@/components/layout/page-heading'
import { LessonRoom } from '@/components/lessons/lesson-room'
import { RecordingPlayer } from '@/components/lessons/recording-player'
import { Badge } from '@/components/ui/badge'

const STATUS_VARIANTS: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
  completed: 'default',
  scheduled: 'secondary',
  canceled: 'destructive',
  in_progress: 'secondary',
}

export default async function LessonDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const user = await requireAuth()
  const supabase = await createClient()
  const t = await getTranslations('lessonRoom')
  const format = await getFormatter()

  const { data: lessonRow } = await supabase
    .from('lessons')
    .select('*')
    .eq('id', id)
    .single()

  if (!lessonRow) notFound()

  if (lessonRow.learner_id !== user.id && lessonRow.tutor_id !== user.id) {
    notFound()
  }

  // Merge tutor/learner display info from public_profiles.
  const profiles = await fetchPublicProfiles(supabase, [lessonRow.tutor_id, lessonRow.learner_id])
  const lesson = {
    ...lessonRow,
    tutor: profiles.get(lessonRow.tutor_id) ?? null,
    learner: profiles.get(lessonRow.learner_id) ?? null,
  }

  const scheduledDate = format.dateTime(new Date(lesson.scheduled_at), {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })

  const statusVariant = STATUS_VARIANTS[lesson.status] ?? 'outline'
  const statusLabel =
    lesson.status === 'completed' ||
    lesson.status === 'scheduled' ||
    lesson.status === 'canceled' ||
    lesson.status === 'in_progress'
      ? t(`status.${lesson.status}`)
      : lesson.status

  const tutorName = (lesson.tutor as { display_name: string } | null)?.display_name ?? t('common.tutor')

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <PageHeading title={t('detail.title')} />
          <p className="text-muted-foreground tabular-nums">
            {t('detail.meta', { date: scheduledDate, duration: lesson.duration_minutes })}
          </p>
        </div>
        <Badge variant={statusVariant}>{statusLabel}</Badge>
      </div>

      <LessonRoom
        lessonId={lesson.id}
        roomUrl={lesson.daily_room_url}
        userId={user.id}
        userName={user.display_name ?? t('common.user')}
        tutorName={tutorName}
        scheduledAt={lesson.scheduled_at}
        durationMinutes={lesson.duration_minutes}
        prepNotes={lesson.prep_notes ?? null}
      />

      {lesson.status === 'completed' && lesson.recording_url && (
        <RecordingPlayer
          recordingUrl={lesson.recording_url}
          lessonDate={lesson.scheduled_at}
          tutorName={tutorName}
        />
      )}
    </div>
  )
}
