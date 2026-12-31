'use client'

import { Link } from '@/i18n/navigation'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { buttonVariants } from '@/components/ui/button-variants'
import { useTranslations } from 'next-intl'
import { Star } from 'lucide-react'

interface TutorCardProps {
  tutor: {
    id: string
    user_id: string
    bio: string
    bio_ja: string
    hourly_rate: number | null
    specialties: string[]
    average_rating: number
    total_lessons: number
    is_available: boolean
    user: {
      display_name: string
      avatar_url: string | null
      role: string
    }
  }
  locale: string
}

export function TutorCard({ tutor, locale }: TutorCardProps) {
  const t = useTranslations('tutorsDash')
  const tf = useTranslations('filters')
  const bio = locale === 'ja' ? tutor.bio_ja || tutor.bio : tutor.bio
  const isCertified = tutor.user.role === 'certified_tutor'
  const price = `¥${(isCertified ? 2500 : (tutor.hourly_rate ?? 0)).toLocaleString()}`

  return (
    <article className="grid gap-x-6 gap-y-4 py-6 sm:grid-cols-[4.5rem_1fr_auto] sm:items-center">
      <Avatar className="size-16 sm:size-18">
        <AvatarImage src={tutor.user.avatar_url ?? undefined} alt="" />
        <AvatarFallback className="bg-accent text-2xl font-bold text-accent-foreground">{tutor.user.display_name.charAt(0)}</AvatarFallback>
      </Avatar>
      <div className="min-w-0">
        <h2 className="text-xl font-bold">{tutor.user.display_name}</h2>
        <p className="mt-0.5 flex flex-wrap items-center gap-x-4 text-[0.9375rem] text-muted-foreground">
          <span>{t(isCertified ? 'certified' : 'community')}</span>
          {tutor.total_lessons > 0 ? (
            <span className="flex items-center gap-1">
              <Star className="size-4 fill-primary text-primary" aria-hidden="true" />
              {t('rating', { rating: tutor.average_rating.toFixed(1), count: tutor.total_lessons })}
            </span>
          ) : (
            <span>{t('new')}</span>
          )}
        </p>
        <p className="mt-2 max-w-prose text-base">{bio}</p>
        <p className="mt-2 flex flex-wrap gap-x-4 text-[0.9375rem] text-muted-foreground">
          {tutor.specialties.map((name) => {
            const key = name.toLowerCase() as 'business'
            return <span key={name}>{tf.has(key) ? tf(key) : name}</span>
          })}
        </p>
      </div>
      <div className="flex items-center gap-4 sm:flex-col sm:items-end sm:gap-3">
        <p className="font-semibold">{t('price', { price })}</p>
        <Link href={`/dashboard/tutors/${tutor.user_id}`} className={buttonVariants({ size: 'lg' })}>{t('view')}</Link>
      </div>
    </article>
  )
}
