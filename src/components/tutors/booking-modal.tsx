'use client'

import { useState, useTransition } from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { bookLesson } from '@/lib/actions/lessons'
import { toast } from 'sonner'
import { Clock, Calendar, CreditCard, Loader2 } from 'lucide-react'

// mapBookingError currently returns localized Japanese messages regardless of
// locale; match the credit error without embedding raw Japanese text here.
const CREDIT_ERROR_PATTERN = /\u30af\u30ec\u30b8\u30c3\u30c8|credit/i

interface BookingModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  tutorName: string
  tutorAvatar: string | null
  tutorId: string
  selectedTime: string // ISO string
  duration: 25 | 50
  isCertified: boolean
  onSuccess: (lessonId: string) => void
}

export function BookingModal({
  open,
  onOpenChange,
  tutorName,
  tutorAvatar,
  tutorId,
  selectedTime,
  duration,
  isCertified,
  onSuccess,
}: BookingModalProps) {
  const t = useTranslations('tutorProfile.booking')
  const locale = useLocale()
  const intlLocale = locale === 'ja' ? 'ja-JP' : 'en-US'

  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  const formattedDate = new Date(selectedTime).toLocaleDateString(intlLocale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long',
    timeZone: 'Asia/Tokyo',
  })

  const formattedTime = new Date(selectedTime).toLocaleTimeString(intlLocale, {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Tokyo',
  })

  const creditType = isCertified ? t('certifiedCredit') : t('communityCredit')

  function handleConfirm() {
    setError(null)
    startTransition(async () => {
      const result = await bookLesson({
        tutorId,
        scheduledAt: selectedTime,
        durationMinutes: duration,
      })

      if (result.error) {
        if (CREDIT_ERROR_PATTERN.test(result.error)) {
          setError('credits')
        } else {
          toast.error(result.error)
        }
        return
      }

      if (result.success && result.lessonId) {
        toast.success(t('successToast'))
        onOpenChange(false)
        onSuccess(result.lessonId)
      }
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="border-border bg-card sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-foreground">{t('title')}</DialogTitle>
          <DialogDescription>{t('description')}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Tutor info */}
          <div className="flex items-center gap-3">
            <Avatar size="lg">
              {tutorAvatar && <AvatarImage src={tutorAvatar} alt={tutorName} />}
              <AvatarFallback className="bg-accent font-medium text-accent-foreground">
                {tutorName.charAt(0)}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="font-medium text-foreground">{tutorName}</p>
              <Badge variant={isCertified ? 'default' : 'secondary'}>
                {isCertified ? t('certifiedBadge') : t('communityBadge')}
              </Badge>
            </div>
          </div>

          <Separator />

          {/* Booking details */}
          <div className="space-y-3 text-foreground">
            <div className="flex items-center gap-2 text-sm">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <span className="tabular-nums">{formattedDate}</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <span className="tabular-nums">{formattedTime} (JST)</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <Badge variant="outline" className="border-border tabular-nums">
                {t('durationBadge', { count: duration })}
              </Badge>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <CreditCard className="h-4 w-4 text-muted-foreground" />
              <span className="tabular-nums">{t('creditSummary', { type: creditType })}</span>
            </div>
          </div>

          {/* Credit error */}
          {error === 'credits' && (
            <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
              <p className="font-medium">{t('insufficientCreditsTitle')}</p>
              <p className="mt-1">
                {t.rich('insufficientCreditsBody', {
                  link: (chunks) => (
                    <Link
                      href="/dashboard/settings?tab=subscription"
                      className="underline underline-offset-2 hover:text-destructive/80"
                    >
                      {chunks}
                    </Link>
                  ),
                })}
              </p>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isPending}
          >
            {t('cancel')}
          </Button>
          <Button onClick={handleConfirm} disabled={isPending}>
            {isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                {t('booking')}
              </>
            ) : (
              t('confirm')
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
