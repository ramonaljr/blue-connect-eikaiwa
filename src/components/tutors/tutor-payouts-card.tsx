'use client'

import { useState, useTransition } from 'react'
import { useTranslations } from 'next-intl'
import { Button } from '@/components/ui/button'
import { createTutorConnectOnboardingLink } from '@/lib/actions/payouts'

type Props = {
  paidTotal: number
  pendingTotal: number
  payoutsEnabled: boolean
  onboardingStarted: boolean
}

function yen(n: number) {
  return `¥${n.toLocaleString('ja-JP')}`
}

export function TutorPayoutsCard({ paidTotal, pendingTotal, payoutsEnabled, onboardingStarted }: Props) {
  const t = useTranslations('tutorArea')
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  const handleConnect = () => {
    setError(null)
    startTransition(async () => {
      const result = await createTutorConnectOnboardingLink()
      if ('url' in result) {
        window.location.href = result.url
      } else {
        setError(t('setupFailed'))
      }
    })
  }

  return (
    <section className="rounded-[2rem] border border-border bg-card p-5 md:p-7">
      <h2 className="text-lg font-bold">{t('earnings')}</h2>
      <dl className="mt-3 flex gap-10">
        <div>
          <dt className="text-muted-foreground">{t('paid')}</dt>
          <dd className="text-3xl font-bold tabular-nums">{yen(paidTotal)}</dd>
        </div>
        {pendingTotal > 0 && (
          <div>
            <dt className="text-muted-foreground">{t('pending')}</dt>
            <dd className="text-3xl font-bold tabular-nums">{yen(pendingTotal)}</dd>
          </div>
        )}
      </dl>
      <p className="mt-4 text-muted-foreground">{t(payoutsEnabled ? 'ready' : 'setup')}</p>
      {!payoutsEnabled && (
        <Button size="lg" className="mt-4" onClick={handleConnect} disabled={isPending}>{t(onboardingStarted ? 'resume' : 'start')}</Button>
      )}
      {error && <p role="alert" className="mt-2 text-destructive">{error}</p>}
    </section>
  )
}
