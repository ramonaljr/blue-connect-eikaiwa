'use client'

import { useState } from 'react'
import { Star } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { submitCourseRating } from '@/lib/actions/exercises'
import { cn } from '@/lib/utils'

interface CourseRatingFormProps {
  courseId: string
}

export function CourseRatingForm({ courseId }: CourseRatingFormProps) {
  const t = useTranslations('courseTest')
  const [rating, setRating] = useState(0)
  const [hoveredRating, setHoveredRating] = useState(0)
  const [review, setReview] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [failed, setFailed] = useState(false)

  async function handleSubmit() {
    if (rating === 0) return

    setSubmitting(true)
    setFailed(false)
    const result = await submitCourseRating({
      courseId,
      rating,
      review,
    })

    if (result.error) {
      setFailed(true)
    } else {
      setSubmitted(true)
    }
    setSubmitting(false)
  }

  if (submitted) {
    return (
      <div role="status" className="rounded-[2rem] bg-secondary px-6 py-10 md:px-10">
        <p className="text-xl font-bold">{t('thanks')}</p>
        <p className="mt-2 text-base text-muted-foreground">{t('thanksBody')}</p>
      </div>
    )
  }

  const displayRating = hoveredRating || rating

  return (
    <section className="rounded-[2rem] border border-border bg-card p-5 md:p-9">
      <h3 className="text-xl font-bold md:text-2xl">{t('rate')}</h3>
      <div className="mt-4 -ml-2 flex">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => setRating(star)}
            onMouseEnter={() => setHoveredRating(star)}
            onMouseLeave={() => setHoveredRating(0)}
            aria-label={t('stars', { count: star })}
            aria-pressed={rating === star}
            className="grid size-12 place-items-center rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <Star
              className={cn('size-8', star <= displayRating ? 'fill-primary text-primary' : 'text-muted-foreground')}
              aria-hidden
            />
          </button>
        ))}
      </div>

      <label htmlFor="review" className="mt-6 block text-base font-medium">
        {t('review')}
      </label>
      <Textarea
        id="review"
        value={review}
        onChange={(e) => setReview(e.target.value)}
        placeholder={t('reviewPlaceholder')}
        rows={4}
        className="mt-2 min-h-28 rounded-2xl px-4 py-3 text-base md:text-base"
      />
      {failed && (
        <p role="alert" className="mt-4 rounded-2xl bg-destructive/10 px-4 py-3 text-base text-destructive">
          {t('sendFailed')}
        </p>
      )}
      <Button size="xl" className="mt-6" onClick={handleSubmit} disabled={rating === 0 || submitting}>
        {submitting ? t('sending') : t('send')}
      </Button>
    </section>
  )
}
