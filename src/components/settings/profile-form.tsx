'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { toast } from 'sonner'
import { updateProfile } from '@/lib/actions/settings'
import type { User, CEFRLevel } from '@/lib/types/database'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from '@/components/ui/select'

const CEFR_LEVELS = [
  'A1',
  'A2',
  'B1',
  'B2',
  'C1',
  'C2',
] as const

const TIMEZONES = [
  'Asia/Tokyo',
  'America/New_York',
  'America/Los_Angeles',
  'America/Chicago',
  'Europe/London',
  'Europe/Paris',
  'Asia/Shanghai',
  'Asia/Seoul',
  'Australia/Sydney',
] as const

interface ProfileFormProps {
  user: User
}

export function ProfileForm({ user }: ProfileFormProps) {
  const t = useTranslations('settingsPage')
  const [displayName, setDisplayName] = useState(user.display_name)
  const [fullName, setFullName] = useState(user.full_name)
  const [englishLevel, setEnglishLevel] = useState<CEFRLevel>(user.english_level)
  const [timezone, setTimezone] = useState(user.timezone)
  const [loading, setLoading] = useState(false)

  // Accounts can hold a zone that isn't in the short list.
  const zoneLabel = (zone: string) => (TIMEZONES.some((z) => z === zone) ? t(`zones.${zone as (typeof TIMEZONES)[number]}`) : zone)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)

    try {
      const result = await updateProfile({
        display_name: displayName,
        full_name: fullName,
        english_level: englishLevel,
        timezone,
      })

      if (result.error) {
        toast.error(t('failed'))
      } else {
        toast.success(t('saved'))
      }
    } catch {
      toast.error(t('failed'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('profile')}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="display_name">{t('displayName')}</Label>
            <Input
              id="display_name"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="full_name">{t('fullName')}</Label>
            <Input
              id="full_name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="english_level">{t('englishLevel')}</Label>
            <Select
              value={englishLevel}
              onValueChange={(value) => setEnglishLevel(value as CEFRLevel)}
            >
              <SelectTrigger id="english_level">
                <span>{t(`levels.${englishLevel}`)}</span>
              </SelectTrigger>
              <SelectContent>
                {CEFR_LEVELS.map((level) => (
                  <SelectItem key={level} value={level}>{t(`levels.${level}`)}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="timezone">{t('timezone')}</Label>
            <Select value={timezone} onValueChange={(value) => value && setTimezone(value)}>
              <SelectTrigger id="timezone">
                <span>{zoneLabel(timezone)}</span>
              </SelectTrigger>
              <SelectContent>
                {TIMEZONES.map((zone) => (
                  <SelectItem key={zone} value={zone}>{t(`zones.${zone}`)}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Button type="submit" size="xl" disabled={loading}>
            {loading ? t('saving') : t('save')}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
