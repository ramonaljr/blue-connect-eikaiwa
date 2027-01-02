'use client'

import { useTranslations } from 'next-intl'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Globe, Sparkles } from 'lucide-react'

interface TutorAboutProps {
  tutor: {
    bio: string
    bio_ja: string
    languages_spoken: string[]
    specialties: string[]
    certification_status: string
  }
  locale: string
}

export function TutorAbout({ tutor, locale }: TutorAboutProps) {
  const t = useTranslations('tutorProfile.about')
  const bio = locale === 'ja' ? tutor.bio_ja || tutor.bio : tutor.bio

  return (
    <div className="space-y-6">
      {/* Bio */}
      <Card className="border-border bg-card">
        <CardHeader>
          <CardTitle className="text-lg text-foreground">{t('bioTitle')}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
            {bio}
          </p>
          {/* Show alternate language bio if available */}
          {locale === 'ja' && tutor.bio && tutor.bio !== tutor.bio_ja && (
            <>
              <Separator className="my-4" />
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
                {tutor.bio}
              </p>
            </>
          )}
          {locale !== 'ja' && tutor.bio_ja && tutor.bio_ja !== tutor.bio && (
            <>
              <Separator className="my-4" />
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
                {tutor.bio_ja}
              </p>
            </>
          )}
        </CardContent>
      </Card>

      {/* Languages */}
      <Card className="border-border bg-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg text-foreground">
            <Globe className="h-5 w-5" />
            {t('languagesTitle')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {tutor.languages_spoken.map((lang) => {
              const key = `languages.${lang.toLowerCase()}` as const
              return (
                <Badge key={lang} variant="secondary">
                  {t.has(key) ? t(key) : lang}
                </Badge>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* Specialties */}
      <Card className="border-border bg-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg text-foreground">
            <Sparkles className="h-5 w-5" />
            {t('specialtiesTitle')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {tutor.specialties.map((spec) => {
              const key = `specialties.${spec.toLowerCase()}` as const
              return (
                <Badge key={spec} variant="outline" className="border-border">
                  {t.has(key) ? t(key) : spec}
                </Badge>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
