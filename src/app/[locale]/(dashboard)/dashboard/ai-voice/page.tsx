import { useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'
import { buttonVariants } from '@/components/ui/button-variants'
import { VoicePageContent } from '@/components/voice/voice-page-content'
import { requireAuth } from '@/lib/auth/guard'
import { cn } from '@/lib/utils'

const sampleScores = [
  { word: 'I', score: 96 },
  { word: 'really', score: 61 },
  { word: 'like', score: 92 },
  { word: 'this', score: 88 },
  { word: 'place', score: 94 },
]

function VoiceLocked() {
  const t = useTranslations('voicePage')

  return (
    <div className="mx-auto max-w-6xl">
      <div className="grid gap-8 rounded-[2rem] bg-ink p-6 text-ink-foreground md:p-10 lg:grid-cols-[1.1fr_1fr] lg:items-center">
        <div>
          <h1 className="text-3xl leading-tight font-bold tracking-tight md:text-4xl">{t('lockedTitle')}</h1>
          <p className="mt-4 max-w-prose text-base leading-relaxed text-ink-muted md:text-lg">{t('lockedBody')}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/dashboard/settings" className={buttonVariants({ size: 'xl', className: 'bg-ink-foreground text-ink hover:bg-ink-foreground/90' })}>{t('plans')}</Link>
            <Link href="/dashboard/ai-chat" className={buttonVariants({ variant: 'ghost', size: 'xl', className: 'text-ink-foreground hover:bg-ink-foreground/10 hover:text-ink-foreground' })}>{t('tryChat')}</Link>
          </div>
        </div>
        <figure className="rounded-3xl bg-card p-6 text-card-foreground md:p-8">
          <figcaption className="text-sm text-muted-foreground">{t('sample')}</figcaption>
          <p lang="en" className="mt-4 flex flex-wrap gap-x-4 gap-y-3">
            {sampleScores.map(({ word, score }) => (
              <span key={word} className={cn('text-2xl font-bold', score < 70 && 'text-primary')}>
                {word}
                <span className="block text-sm font-normal text-muted-foreground tabular-nums">{score}</span>
              </span>
            ))}
          </p>
          <p className="mt-6 text-muted-foreground">{t('sampleNote')}</p>
        </figure>
      </div>
    </div>
  )
}

export default async function AIVoicePage() {
  const user = await requireAuth()
  if (user.subscription_tier === 'free') return <VoiceLocked />

  return (
    <VoicePageContent
      user={{
        id: user.id,
        displayName: user.display_name,
        englishLevel: user.english_level,
        personality: user.ai_personality,
        correctionLevel: user.ai_correction_level,
        tier: user.subscription_tier,
      }}
    />
  )
}
