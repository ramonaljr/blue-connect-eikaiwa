import { useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'
import { buttonVariants } from '@/components/ui/button-variants'
import { BridgeDemo } from '@/components/landing/bridge-demo'
import { ClosingCta } from '@/components/landing/closing-cta'
import { FaqList } from '@/components/landing/faq-list'
import { FooterNav } from '@/components/landing/footer-nav'
import { LessonFlow } from '@/components/landing/lesson-flow'
import { LevelPath } from '@/components/landing/level-path'
import { PlanTable } from '@/components/landing/plan-table'
import { PracticeDemo } from '@/components/landing/practice-demo'
import { ProgressPreview } from '@/components/landing/progress-preview'
import { SilenceGap } from '@/components/landing/silence-gap'
import { VoiceDemo } from '@/components/landing/voice-demo'

const heading = 'text-3xl leading-tight font-bold tracking-tight md:text-5xl md:leading-[1.15]'
const body = 'mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground'

export default function HomePage() {
  const t = useTranslations('landing')

  return (
    <main>
      <section className="mx-auto max-w-6xl px-5 pt-8 pb-20 md:pt-10 md:pb-28">
        <h1 className="text-[clamp(1.95rem,8.4vw,5rem)] leading-[1.14] font-extrabold tracking-[-0.03em]">
          <span className="block">{t('hero.title1')}</span>
          <span className="block">{t('hero.title2')}</span>
        </h1>
        <div className="mt-6 flex flex-col gap-6 md:flex-row md:items-end md:justify-between md:gap-12">
          <p className="max-w-[34rem] text-lg leading-relaxed text-muted-foreground">{t('hero.lead')}</p>
          <div className="flex shrink-0 flex-wrap gap-2">
            <Link href="/signup" className={buttonVariants({ size: 'xl' })}>{t('hero.cta')}</Link>
            <Link href="/pricing" className={buttonVariants({ variant: 'ghost', size: 'xl' })}>{t('hero.secondaryCta')}</Link>
          </div>
        </div>
        <div className="mt-8 md:mt-10">
          <BridgeDemo />
        </div>
      </section>

      <SilenceGap />

      <section className="mx-auto grid max-w-6xl gap-12 px-5 py-20 md:py-32 lg:grid-cols-[1fr_1.15fr] lg:gap-20">
        <div className="lg:pt-10">
          <h2 className={heading}>{t('practice.title')}</h2>
          <p className={body}>{t('practice.body')}</p>
          <h3 className="mt-10 font-semibold">{t('practice.scenariosTitle')}</h3>
          <p className="mt-2 max-w-md leading-relaxed text-muted-foreground">{t('practice.scenarios')}</p>
        </div>
        <PracticeDemo />
      </section>

      <section className="border-y border-border bg-card">
        <div className="mx-auto max-w-6xl px-5 py-20 md:py-32">
          <div className="mb-14 md:mb-20 md:flex md:items-start md:justify-between md:gap-16">
            <h2 className={`${heading} max-w-xl`}>{t('voice.title')}</h2>
            <div className="max-w-md max-md:mt-5">
              <p className="text-lg leading-relaxed text-muted-foreground">{t('voice.body')}</p>
              <p className="mt-3 font-medium">{t('voice.plan')}</p>
            </div>
          </div>
          <VoiceDemo />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-20 md:py-32">
        <h2 className={`${heading} max-w-3xl`}>{t('levels.title')}</h2>
        <p className={body}>{t('levels.body')}</p>
        <div className="mt-10 md:mt-4">
          <LevelPath />
        </div>
      </section>

      <section className="border-t border-border">
        <div className="mx-auto max-w-6xl px-5 py-20 md:py-32">
          <h2 className={`${heading} max-w-3xl`}>{t('lesson.title')}</h2>
          <p className={`${body} mb-12 md:mb-16`}>{t('lesson.body')}</p>
          <LessonFlow />
          <Link href="/tutors" className={`${buttonVariants({ variant: 'outline', size: 'xl' })} mt-12`}>{t('lesson.cta')}</Link>
        </div>
      </section>

      <section className="bg-accent/60">
        <div className="mx-auto grid max-w-6xl gap-12 px-5 py-20 md:py-32 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
          <div>
            <h2 className={heading}>{t('progress.title')}</h2>
            <p className={body}>{t('progress.body')}</p>
          </div>
          <ProgressPreview />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-20 md:py-32">
        <div className="mb-10 md:mb-14">
          <h2 className={heading}>{t('plans.title')}</h2>
          <p className={body}>{t('plans.body')}</p>
        </div>
        <PlanTable />
        <Link href="/pricing" className={`${buttonVariants({ variant: 'link', size: 'lg' })} mt-5 -ml-4 text-base`}>{t('plans.link')}</Link>
      </section>

      <section className="mx-auto grid max-w-6xl gap-10 px-5 pb-24 md:pb-36 lg:grid-cols-[1fr_2fr]">
        <h2 className={heading}>{t('faq.title')}</h2>
        <FaqList
          name="landing-faq"
          items={(['1', '2', '3', '4', '5'] as const).map((n) => ({ question: t(`faq.q${n}`), answer: t(`faq.a${n}`) }))}
        />
      </section>

      <ClosingCta />
      <FooterNav />
    </main>
  )
}
