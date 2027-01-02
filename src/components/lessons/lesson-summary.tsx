'use client'

import { useState } from 'react'
import { useFormatter, useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { buttonVariants } from '@/components/ui/button-variants'
import { Separator } from '@/components/ui/separator'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { PostLessonReview } from './post-lesson-review'
import {
  Star,
  RefreshCw,
  Download,
  Bot,
  FileText,
  NotepadText,
  BookOpen,
} from 'lucide-react'

interface LessonData {
  id: string
  scheduled_at: string
  duration_minutes: number
  status: string
  tutor_id: string
  learner_rating: number | null
  learner_review: string | null
  learner_review_categories: Record<string, number> | null
  tutor?: { display_name: string; avatar_url: string | null }
}

interface LessonNotes {
  ai_summary?: string | null
  shared_notes?: string | null
  tutor_private_notes?: string | null
}

interface LessonPrep {
  topics?: string | null
  vocabulary?: string[]
  goals?: string[]
}

interface LessonSummaryProps {
  lesson: LessonData
  notes: LessonNotes | null
  prep: LessonPrep | null
  showReview: boolean
}

const STATUS_VARIANTS: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
  completed: 'default',
  scheduled: 'secondary',
  canceled: 'destructive',
  in_progress: 'secondary',
}

const REVIEW_CATEGORY_KEYS = new Set(['communication', 'patience', 'expertise', 'value'])

function RatingStars({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          className={`size-4 ${
            i < rating
              ? 'fill-primary text-primary'
              : 'text-muted-foreground/30'
          }`}
        />
      ))}
    </div>
  )
}

export function LessonSummary({ lesson, notes, prep, showReview }: LessonSummaryProps) {
  const t = useTranslations('lessonRoom')
  const format = useFormatter()
  const [reviewSubmitted, setReviewSubmitted] = useState(false)

  const tutorName = lesson.tutor?.display_name ?? t('common.tutor')
  const tutorInitial = tutorName.charAt(0)
  const hasRating = lesson.learner_rating != null || reviewSubmitted

  const formattedDate = format.dateTime(new Date(lesson.scheduled_at), {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'short',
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

  function downloadNotes() {
    const lines: string[] = []

    lines.push(t('summary.downloadTitle', { date: formattedDate }))
    lines.push(t('summary.downloadTutor', { name: tutorName }))
    lines.push(t('summary.downloadDuration', { minutes: lesson.duration_minutes }))
    lines.push('')

    if (notes?.ai_summary) {
      lines.push(`--- ${t('summary.aiSummary')} ---`)
      lines.push(notes.ai_summary)
      lines.push('')
    }

    if (notes?.shared_notes) {
      lines.push(`--- ${t('summary.sharedNotes')} ---`)
      lines.push(notes.shared_notes)
      lines.push('')
    }

    if (prep?.topics) {
      lines.push(`--- ${t('summary.prepTopicsSection')} ---`)
      lines.push(prep.topics)
      lines.push('')
    }

    if (prep?.vocabulary?.length) {
      lines.push(`--- ${t('summary.prepVocabSection')} ---`)
      lines.push(prep.vocabulary.join(', '))
      lines.push('')
    }

    if (prep?.goals?.length) {
      lines.push(`--- ${t('summary.prepGoalsSection')} ---`)
      prep.goals.forEach((g: string) => lines.push(`- ${g}`))
      lines.push('')
    }

    if (notes?.tutor_private_notes) {
      lines.push(`--- ${t('summary.tutorNotes')} ---`)
      lines.push(notes.tutor_private_notes)
      lines.push('')
    }

    if (lesson.learner_review) {
      const stars = `${'★'.repeat(lesson.learner_rating ?? 0)}${'☆'.repeat(5 - (lesson.learner_rating ?? 0))}`
      lines.push(`--- ${t('summary.yourReview')} ---`)
      lines.push(t('summary.downloadRating', { stars }))
      lines.push(lesson.learner_review)
      lines.push('')
    }

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `lesson-notes-${lesson.id.slice(0, 8)}.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6">
      {/* Lesson Info Header */}
      <Card className="border-border bg-card">
        <CardContent className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <Avatar className="h-12 w-12">
              {lesson.tutor?.avatar_url ? (
                <AvatarImage src={lesson.tutor.avatar_url} alt={tutorName} />
              ) : null}
              <AvatarFallback className="text-lg">{tutorInitial}</AvatarFallback>
            </Avatar>
            <div>
              <h2 className="text-lg font-semibold text-foreground">{tutorName}</h2>
              <p className="text-sm text-muted-foreground tabular-nums">
                {formattedDate}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline" className="tabular-nums">
              {t('common.minutes', { count: lesson.duration_minutes })}
            </Badge>
            <Badge variant={statusVariant}>{statusLabel}</Badge>
          </div>
        </CardContent>
      </Card>

      {/* AI Summary */}
      {notes?.ai_summary && (
        <Card className="border-border bg-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base text-foreground">
              <Bot className="h-5 w-5" />
              {t('summary.aiSummary')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
              {notes.ai_summary}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Shared Notes */}
      {notes?.shared_notes && (
        <Card className="border-border bg-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base text-foreground">
              <FileText className="h-5 w-5" />
              {t('summary.sharedNotes')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
              {notes.shared_notes}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Lesson Preparation */}
      {prep && (
        <Card className="border-border bg-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base text-foreground">
              <NotepadText className="h-5 w-5" />
              {t('summary.lessonPrep')}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {prep.topics && (
              <div>
                <p className="mb-1 text-sm font-medium text-foreground">{t('summary.prepTopics')}</p>
                <p className="text-sm text-muted-foreground">{prep.topics}</p>
              </div>
            )}
            {(prep.vocabulary?.length ?? 0) > 0 && (
              <div>
                <p className="mb-1 text-sm font-medium text-foreground">{t('summary.prepVocab')}</p>
                <div className="flex flex-wrap gap-1.5">
                  {(prep.vocabulary ?? []).map((word: string) => (
                    <Badge key={word} variant="secondary">
                      {word}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
            {(prep.goals?.length ?? 0) > 0 && (
              <div>
                <p className="mb-1 text-sm font-medium text-foreground">{t('summary.prepGoals')}</p>
                <ul className="list-inside list-disc space-y-1 text-sm text-muted-foreground">
                  {(prep.goals ?? []).map((goal: string) => (
                    <li key={goal}>{goal}</li>
                  ))}
                </ul>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Tutor Notes */}
      {notes?.tutor_private_notes && (
        <Card className="border-border bg-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base text-foreground">
              <BookOpen className="h-5 w-5" />
              {t('summary.tutorNotes')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
              {notes.tutor_private_notes}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Review Form or Submitted Review */}
      {showReview && !hasRating && (
        <PostLessonReview
          lessonId={lesson.id}
          onSubmitted={() => setReviewSubmitted(true)}
        />
      )}

      {hasRating && !reviewSubmitted && (
        <Card className="border-border bg-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base text-foreground">
              <Star className="h-5 w-5" />
              {t('summary.yourReview')}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <RatingStars rating={lesson.learner_rating ?? 0} />
            {lesson.learner_review_categories && (
              <div className="grid gap-2 sm:grid-cols-2">
                {Object.entries(lesson.learner_review_categories as Record<string, number>).map(
                  ([key, val]) => (
                    <div key={key} className="flex items-center justify-between rounded-lg border border-border p-2">
                      <span className="text-xs text-muted-foreground">
                        {REVIEW_CATEGORY_KEYS.has(key) ? t(`review.categories.${key}`) : key}
                      </span>
                      <RatingStars rating={val} />
                    </div>
                  )
                )}
              </div>
            )}
            {lesson.learner_review && (
              <p className="text-sm text-muted-foreground">{lesson.learner_review}</p>
            )}
          </CardContent>
        </Card>
      )}

      {reviewSubmitted && (
        <Card className="border-border bg-card">
          <CardContent className="flex items-center gap-2 p-6 text-sm text-success">
            <Star className="h-4 w-4 fill-success" />
            {t('summary.reviewSubmitted')}
          </CardContent>
        </Card>
      )}

      <Separator />

      {/* Action Buttons */}
      <div className="flex flex-wrap gap-3">
        <Link
          href={`/dashboard/tutors/${lesson.tutor_id}`}
          className={buttonVariants({ variant: 'default' })}
        >
          <RefreshCw className="mr-2 h-4 w-4" />
          {t('summary.rebook')}
        </Link>
        <Button variant="outline" onClick={downloadNotes}>
          <Download className="mr-2 h-4 w-4" />
          {t('summary.download')}
        </Button>
      </div>
    </div>
  )
}
