import { useFormatter, useLocale, useTranslations } from 'next-intl'
import { ChevronRight } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import { buttonVariants } from '@/components/ui/button-variants'
import type { LearningRecommendation } from '@/lib/actions/adaptive-path'
import type { DailyMission } from '@/lib/actions/missions'
import { chooseNextStep, practiceWeek } from '@/lib/next-step'
import { cn } from '@/lib/utils'
import { MissionsList } from './missions-list'
import { WeekLine } from './week-line'

const XP_PER_LEVEL = 1000

export interface HomeViewProps {
  name: string
  timeZone: string
  now: Date
  xp: number
  streakDays: number
  todayXP: number
  practisedAt: string[]
  lesson: { id: string; scheduled_at: string; duration_minutes: number; tutorName: string | null } | null
  course: { id: string; title: string; title_ja: string | null } | null
  conversation: { topic: string | null; mode?: string | null } | null
  missions: DailyMission[]
  recommendations: LearningRecommendation[]
}

export function HomeView(props: HomeViewProps) {
  const t = useTranslations('home')
  const locale = useLocale()
  const format = useFormatter()
  const { now, timeZone, lesson, course, conversation } = props

  const hour = Number(new Intl.DateTimeFormat('en-GB', { timeZone, hour: '2-digit', hourCycle: 'h23' }).format(now))
  const greeting = hour >= 4 && hour < 11 ? 'morning' : hour >= 11 && hour < 18 ? 'afternoon' : 'evening'
  const step = chooseNextStep({ lessonAt: lesson?.scheduled_at ?? null, hasCourse: !!course, hasConversation: !!conversation, now })

  const lessonDate = lesson && new Date(lesson.scheduled_at)
  const lessonStarting = !!lessonDate && lessonDate.getTime() - now.getTime() <= 5 * 60 * 1000
  const lessonTime =
    lessonDate && format.dateTime(lessonDate, { timeZone, month: 'long', day: 'numeric', weekday: 'short', hour: '2-digit', minute: '2-digit' })
  const tutor = lesson?.tutorName ?? t('next.tutorFallback')

  const next = {
    lesson: lesson && {
      title: lessonStarting ? t('next.lessonSoon') : t('next.lessonTitle', { tutor }),
      body: `${lessonTime} · ${t('next.minutes', { count: lesson.duration_minutes })}`,
      cta: t(lessonStarting ? 'next.join' : 'next.prepare'),
      href: `/dashboard/lessons/${lesson.id}`,
    },
    course: course && {
      title: locale === 'ja' ? (course.title_ja ?? course.title) : course.title,
      body: t('next.courseBody'),
      cta: t('next.courseCta'),
      href: `/dashboard/courses/${course.id}`,
    },
    chat: {
      title: t('next.chatTitle'),
      body: conversation?.topic ? t('next.chatBody', { topic: conversation.topic }) : t('next.chatBodyPlain'),
      cta: t('next.chatCta'),
      href: !conversation?.mode || conversation.mode === 'text_chat' ? '/dashboard/ai-chat' : '/dashboard/ai-voice',
    },
    first: { title: t('next.firstTitle'), body: t('next.firstBody'), cta: t('next.firstCta'), href: '/dashboard/ai-chat' },
  }[step]!

  const week = practiceWeek(props.practisedAt, timeZone, now).map(({ date, done }) => ({
    done,
    label: format.dateTime(date, { timeZone, weekday: 'short' }),
  }))
  const suggestions = props.recommendations.filter((item) => item.href !== next.href).slice(0, 3)
  const level = Math.floor(props.xp / XP_PER_LEVEL) + 1

  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="text-2xl font-bold tracking-tight md:text-3xl">{t(`greeting.${greeting}`, { name: props.name })}</h1>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.55fr_1fr] lg:items-start">
        <div className="flex min-w-0 flex-col gap-8">
          <section aria-labelledby="next-step" className="relative flex min-h-72 flex-col overflow-hidden rounded-[2rem] bg-ink p-6 text-ink-foreground md:min-h-80 md:p-9">
            <svg viewBox="0 0 600 160" preserveAspectRatio="none" fill="none" aria-hidden="true" className="absolute right-0 bottom-0 h-28 w-[55%] md:h-40">
              <path d="M0 165C150 150 230 120 340 78S520 20 605 20" className="stroke-ink-line" strokeWidth="5" vectorEffect="non-scaling-stroke" />
            </svg>
            <p className={cn('relative font-medium', step === 'lesson' && lessonStarting ? 'w-fit rounded-full bg-live px-3 py-1 text-live-foreground' : 'text-ink-muted')}>
              {t('next.label')}
            </p>
            <h2 id="next-step" className="relative mt-3 max-w-[18ch] text-3xl leading-tight font-bold tracking-tight md:text-5xl md:leading-[1.15]">{next.title}</h2>
            <p className="relative mt-3 max-w-md leading-relaxed text-ink-muted md:text-lg">{next.body}</p>
            <Link href={next.href} className={buttonVariants({ size: 'xl', className: 'relative mt-auto self-start bg-ink-foreground text-ink hover:bg-ink-foreground/90' })}>
              {next.cta}
            </Link>
          </section>

          {lesson && step !== 'lesson' && (
            <section>
              <h2 className="text-lg font-bold">{t('upcoming')}</h2>
              <Link href={`/dashboard/lessons/${lesson.id}`} className="mt-2 flex min-h-16 items-center gap-4 border-y border-border py-3 outline-none hover:text-primary focus-visible:ring-3 focus-visible:ring-ring/50">
                <span className="flex-1">
                  <span className="block font-semibold">{t('next.lessonTitle', { tutor })}</span>
                  <span className="text-muted-foreground">{lessonTime}</span>
                </span>
                <ChevronRight className="size-5 text-muted-foreground" aria-hidden="true" />
              </Link>
            </section>
          )}

          {suggestions.length > 0 && (
            <section>
              <h2 className="text-lg font-bold">{t('suggestions')}</h2>
              <ul className="mt-2 divide-y divide-border border-y border-border">
                {suggestions.map((item) => (
                  <li key={`${item.type}-${item.title}`}>
                    <Link href={item.href} className="flex min-h-18 items-center gap-4 py-3 outline-none hover:text-primary focus-visible:ring-3 focus-visible:ring-ring/50">
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold">{locale === 'ja' ? item.title_ja : item.title}</span>
                        <span className="text-muted-foreground">{locale === 'ja' ? item.reason_ja : item.reason}</span>
                      </span>
                      <ChevronRight className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <div className="flex min-w-0 flex-col gap-6 rounded-[2rem] border border-border bg-card p-5 md:p-7">
          <section>
            <div className="mb-5 flex flex-wrap items-baseline justify-between gap-x-4">
              <h2 className="text-lg font-bold">{t('week.title')}</h2>
              <p className="font-semibold text-primary">{props.streakDays > 0 ? t('week.streak', { count: props.streakDays }) : t('week.noStreak')}</p>
            </div>
            <WeekLine days={week} />
            <dl className="mt-6 grid grid-cols-2 gap-4">
              <div>
                <dt className="text-muted-foreground">{t('week.xpToday')}</dt>
                <dd className="text-2xl font-bold tabular-nums">{props.todayXP}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">{t('week.level')}</dt>
                <dd className="text-2xl font-bold tabular-nums">{level}</dd>
              </div>
            </dl>
            <p className="mt-1 text-sm text-muted-foreground">{t('week.toNext', { count: XP_PER_LEVEL - (props.xp % XP_PER_LEVEL) })}</p>
          </section>

          {props.missions.length > 0 && (
            <section className="border-t border-border pt-5">
              <h2 className="text-lg font-bold">{t('missions.title')}</h2>
              <MissionsList missions={props.missions} />
            </section>
          )}
        </div>
      </div>
    </div>
  )
}
