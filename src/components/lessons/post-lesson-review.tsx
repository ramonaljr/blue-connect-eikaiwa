'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Star } from 'lucide-react'
import { toast } from 'sonner'
import { submitLessonReview } from '@/lib/actions/lesson-review'

interface PostLessonReviewProps {
  lessonId: string
  onSubmitted: () => void
}

const CATEGORY_KEYS = ['communication', 'patience', 'expertise', 'value'] as const

function StarRating({
  value,
  onChange,
  size = 'md',
}: {
  value: number
  onChange: (rating: number) => void
  size?: 'sm' | 'md'
}) {
  const [hovered, setHovered] = useState(0)
  const sizeClass = size === 'sm' ? 'size-4' : 'size-6'

  return (
    <div className="flex items-center gap-0.5" onMouseLeave={() => setHovered(0)}>
      {Array.from({ length: 5 }, (_, i) => {
        const starValue = i + 1
        const filled = starValue <= (hovered || value)
        return (
          <button
            key={i}
            type="button"
            onMouseEnter={() => setHovered(starValue)}
            onClick={() => onChange(starValue)}
            className="rounded-sm p-0.5 transition-colors hover:bg-muted"
          >
            <Star
              className={`${sizeClass} ${
                filled
                  ? 'fill-primary text-primary'
                  : 'text-muted-foreground/30'
              }`}
            />
          </button>
        )
      })}
    </div>
  )
}

export function PostLessonReview({ lessonId, onSubmitted }: PostLessonReviewProps) {
  const t = useTranslations('lessonRoom.review')
  const [rating, setRating] = useState(0)
  const [categories, setCategories] = useState<Record<string, number>>({
    communication: 0,
    patience: 0,
    expertise: 0,
    value: 0,
  })
  const [review, setReview] = useState('')
  const [reflection, setReflection] = useState('')
  const [submitting, setSubmitting] = useState(false)

  function setCategoryRating(key: string, value: number) {
    setCategories((prev) => ({ ...prev, [key]: value }))
  }

  async function handleSubmit() {
    if (rating === 0) return
    setSubmitting(true)

    const categoryData = Object.fromEntries(
      Object.entries(categories).filter(([, v]) => v > 0)
    )

    const result = await submitLessonReview({
      lessonId,
      rating,
      review: review.trim() || undefined,
      categories: Object.keys(categoryData).length > 0 ? categoryData : undefined,
      reflection: reflection.trim() || undefined,
    })

    setSubmitting(false)

    if (result.error) {
      toast.error(result.error)
    } else {
      toast.success(t('submitSuccess'))
      onSubmitted()
    }
  }

  return (
    <Card className="border-border bg-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-foreground">
          <Star className="h-5 w-5" />
          {t('title')}
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Overall Rating */}
        <div className="space-y-2">
          <Label>{t('overallRating')}</Label>
          <StarRating value={rating} onChange={setRating} size="md" />
        </div>

        {/* Category Ratings */}
        <div className="space-y-3">
          <Label>{t('categoryRating')}</Label>
          <div className="grid gap-3 sm:grid-cols-2">
            {CATEGORY_KEYS.map((key) => (
              <div key={key} className="flex items-center justify-between gap-2 rounded-lg border border-border p-3">
                <span className="text-sm text-foreground">{t(`categories.${key}`)}</span>
                <StarRating
                  value={categories[key]}
                  onChange={(v) => setCategoryRating(key, v)}
                  size="sm"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Written Review */}
        <div className="space-y-2">
          <Label>{t('writtenLabel')}</Label>
          <Textarea
            value={review}
            onChange={(e) => setReview(e.target.value)}
            placeholder={t('writtenPlaceholder')}
            rows={3}
          />
        </div>

        {/* Reflection */}
        <div className="space-y-2">
          <Label>{t('reflectionLabel')}</Label>
          <Textarea
            value={reflection}
            onChange={(e) => setReflection(e.target.value)}
            placeholder={t('reflectionPlaceholder')}
            rows={3}
          />
        </div>

        {/* Submit */}
        <Button
          onClick={handleSubmit}
          disabled={rating === 0 || submitting}
          className="w-full"
        >
          {submitting ? t('submitting') : t('submit')}
        </Button>
      </CardContent>
    </Card>
  )
}
