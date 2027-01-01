import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { Minus } from 'lucide-react'
import why1 from '@/assets/art/why-1.webp'
import why2 from '@/assets/art/why-2.webp'
import why3 from '@/assets/art/why-3.webp'
import why4 from '@/assets/art/why-4.webp'
import why5 from '@/assets/art/why-5.webp'
import why6 from '@/assets/art/why-6.webp'
import { programFacts, programs, type ProgramKey } from '@/content/programs'
import { cn } from '@/lib/utils'
import { Doodle } from './doodle'
import { Pop, RisingPanel } from './motion'
import { PillLink } from './pill'
import { SectionHead } from './section'
import { Eyebrow } from './tape'

type Props = { program: ProgramKey }

export function ProgramHero({ program }: Props) {
  const t = useTranslations('site')
  const { photo, position } = programs[program]
  return (
    <section className="bg-ink pt-28 pb-14 text-white lg:pt-40 lg:pb-20">
      <div className="site-wrap flex flex-col gap-10">
        <div className="grid items-center gap-10 lg:grid-cols-[1fr_1.02fr]">
          <div className="flex flex-col items-start gap-6">
            <p className="type-tag rounded-full bg-white px-3.5 py-2 text-ink">{t(`programs.items.${program}.tag`)}</p>
            <h1 className="type-h2 lg:text-[3.5rem]">{t(`programs.items.${program}.title`)}</h1>
            <p className="max-w-120 text-ink-muted">{t(`programs.items.${program}.summary`)}</p>
            <PillLink href="/signup">{t('detail.start')}</PillLink>
          </div>
          <Pop from={{ opacity: 0, x: 60, scale: 0.94 }} duration={1.4}>
            <Image
              src={photo}
              alt={t(`programs.items.${program}.photo`)}
              preload
              sizes="(min-width: 1024px) 560px, 92vw"
              className={cn('aspect-[540/500] w-full rounded-[24px] border-[6px] border-white object-cover max-lg:aspect-[4/3]', position)}
            />
          </Pop>
        </div>
        <dl className="grid grid-cols-2 gap-6 rounded-[20px] bg-white p-6 text-ink lg:grid-cols-4">
          {programFacts.map(({ key, doodle }) => (
            <div key={key}>
              <Doodle name={doodle} className="mb-2 -ml-1 size-9 text-primary" />
              <dt className="text-sm text-muted-foreground">{t(`programs.facts.${key}`)}</dt>
              <dd className="text-sm font-medium">{t(`programs.items.${program}.${key}`)}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}

const stageLook = [
  { rise: 'lg:mt-24', color: '#8b97b5' },
  { rise: 'lg:mt-12', color: '#5273c4' },
  { rise: 'lg:mt-0', color: 'var(--primary)' },
]

export function ProgramStages({ program }: Props) {
  const t = useTranslations('site')
  return (
    <section className="site-section bg-muted">
      <div className="site-wrap flex flex-col gap-10">
        <SectionHead layout="stack" eyebrow={t('detail.stages.eyebrow')} title={t('detail.stages.title')} body={t('detail.stages.body')} />
        <ol className="grid gap-3 md:grid-cols-3 lg:gap-4">
          {(['1', '2', '3'] as const).map((n, index) => (
            <li key={n} className={cn('relative isolate flex min-h-52 flex-col justify-between overflow-clip rounded-[20px] p-6 text-white lg:min-h-96', stageLook[index].rise)}>
              <RisingPanel delay={index * 0.08} className="rounded-[20px]" style={{ background: stageLook[index].color }} />
              <span aria-hidden="true" className="self-end text-[3.25rem] leading-none font-extrabold tracking-[-0.04em] text-white/75">0{n}</span>
              <div>
                <h3 className="type-h3">{t(`program.${program}.stages.${n}.title`)}</h3>
                <p className="mt-2 text-white">{t(`program.${program}.stages.${n}.body`)}</p>
              </div>
            </li>
          ))}
        </ol>
        <div className="mx-auto flex max-w-130 flex-col items-center gap-5 text-center">
          <p>{t('detail.levelLine')}</p>
          <PillLink href="/signup">{t('detail.levelCta')}</PillLink>
        </div>
      </div>
    </section>
  )
}

export function ProgramPanel({ program, soon }: Props & { soon: boolean }) {
  const t = useTranslations('site')
  const p = `program.${program}` as const
  return (
    <section className="site-section">
      <div className="site-wrap flex flex-col gap-10">
        <SectionHead layout="stack" eyebrow={t('detail.panel.eyebrow')} title={t('detail.panel.title')} />
        <div className="grid gap-2 rounded-[24px] bg-[#4d5876] p-2 lg:grid-cols-[1.2fr_1fr] lg:items-start">
          <div className="flex flex-col gap-6 rounded-[18px] bg-white p-5 md:p-7">
            <h3 className="type-h3 lg:text-[1.75rem]">{t(`programs.items.${program}.title`)}</h3>
            <div className="rounded-[14px] border border-[#e8cf87] bg-[#fbeec6] p-5">
              <h4 className="type-tag">{t('detail.panel.who')}</h4>
              <p className="mt-2 font-bold">{t(`${p}.who`)}</p>
            </div>
            <div className="rounded-[14px] border border-[#8fd0ea] bg-[#dbf3fc] p-5">
              <h4 className="type-tag">{t('detail.panel.need')}</h4>
              <p className="mt-2 font-bold">{t(`${p}.need`)}</p>
            </div>
            <div>
              <h4 className="type-card">{t('detail.panel.work')}</h4>
              <ul className="mt-4 flex list-disc flex-col gap-1.5 pl-5 marker:text-primary">
                {(['1', '2', '3', '4'] as const).map((n) => <li key={n}>{t(`${p}.work.${n}`)}</li>)}
              </ul>
            </div>
            <div>
              <h4 className="type-card">{t('detail.panel.after')}</h4>
              <p className="mt-3">{t(`${p}.after`)}</p>
            </div>
            <div className="rounded-[18px] bg-ink p-6 text-white">
              <h4 className="type-tag text-white/75">{t('detail.panel.info')}</h4>
              <p className="mt-3 font-semibold">{t(`programs.items.${program}.time`)} · {t(`programs.items.${program}.format`)}</p>
              <p className="type-card mt-2">{t(`programs.items.${program}.price`)}</p>
              <div className="mt-5 flex flex-wrap gap-3">
                <PillLink href="/signup">{t('detail.start')}</PillLink>
                <PillLink href="/pricing" tone="outline">{t('common.pricing')}</PillLink>
              </div>
            </div>
          </div>
          <details open className="group rounded-[18px] bg-white p-5 md:p-7">
            <summary className="type-card flex min-h-11 cursor-pointer list-none items-center justify-between rounded-md text-primary outline-none focus-visible:ring-3 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
              {t('detail.panel.topics')}
              <Minus className="size-5 group-not-open:rotate-90" aria-hidden="true" />
            </summary>
            {soon && (
              <div className="mt-4 rounded-[14px] border border-[#e2c33a] bg-[#fff9d6] p-4 text-sm">
                <p className="font-bold">{t('detail.soonTitle')}</p>
                <p className="mt-1">{t('detail.soonBody')}</p>
                <PillLink href="/courses/ai-chat" tone="outlineDark" className="mt-3">{t('detail.soonLink')}</PillLink>
              </div>
            )}
            <ol className="mt-5 flex flex-col gap-6">
              {(['1', '2', '3', '4', '5'] as const).map((n) => (
                <li key={n} className="grid grid-cols-[3rem_1fr]">
                  <span aria-hidden="true" className="font-bold text-primary tabular-nums">0{n}</span>
                  <div>
                    <h4 className="font-bold">{t(`${p}.topics.${n}.title`)}</h4>
                    <p className="mt-1 text-sm text-muted-foreground">{t(`${p}.topics.${n}.body`)}</p>
                  </div>
                </li>
              ))}
            </ol>
          </details>
        </div>
      </div>
    </section>
  )
}

const why = [why1, why2, why3, why4, why5, why6]

export function WhyLearn() {
  const t = useTranslations('site.why')
  return (
    <section className="site-section">
      <div className="site-wrap flex flex-col gap-12">
        <SectionHead layout="center" eyebrow={t('eyebrow')} title={t('title')} />
        <ol className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {(['1', '2', '3', '4', '5', '6'] as const).map((n, index) => (
            <li key={n}>
              <Pop inView amount={0.3} from={{ opacity: 0, y: 40, scale: 0.7 }} delay={(index % 3) * 0.15} className="mx-auto w-60">
                <Image src={why[index]} alt="" sizes="240px" className="h-auto w-full" />
              </Pop>
              <div className="mt-6 flex items-start gap-4">
                <span aria-hidden="true" className="w-15 shrink-0 text-[3.25rem] leading-none font-extrabold tracking-[-0.04em] text-accent">0{n}</span>
                <h3 className="type-h3 pt-1">{t(`items.${n}.title`)}</h3>
              </div>
              <p className="mt-4 text-muted-foreground">{t(`items.${n}.body`)}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

const plan = [
  { doodle: 'spiral', tilt: -4 },
  { doodle: 'completeBeginners', tilt: 4 },
  { doodle: 'chat', tilt: -2 },
  { doodle: 'doubleLoopArrow', tilt: 3 },
] as const

export function SamplePlan() {
  const t = useTranslations('site.detail.plan')
  return (
    <section className="site-section overflow-x-clip bg-[#4d5876] text-white">
      <div className="site-wrap grid gap-12 lg:grid-cols-2 lg:gap-16">
        <div className="flex flex-col gap-4 self-start lg:sticky lg:top-28">
          <Eyebrow>{t('eyebrow')}</Eyebrow>
          <h2 className="type-h2">{t('title')}</h2>
          <p className="max-w-120 text-white/90">{t('body')}</p>
        </div>
        <ol className="flex flex-col">
          {(['1', '2', '3', '4'] as const).map((n, index) => (
            <li key={n}>
              <Pop inView amount={0.4} from={{ opacity: 0, x: 90, rotate: 0 }} rotate={plan[index].tilt} className="min-h-48 rounded-[20px] border-4 border-[#4d5876] bg-white p-6 text-ink shadow-[0_8px_30px_rgb(8_18_60/0.18)]">
                <h3 className="type-card text-primary">{t(`items.${n}.title`)}</h3>
                <p className="mt-2 max-w-96 text-muted-foreground">{t(`items.${n}.body`)}</p>
                <div className="mt-4 flex items-end justify-between">
                  <Doodle name={plan[index].doodle} className="size-13 text-primary" />
                  <p className="text-[2rem] leading-none font-extrabold tracking-[-0.03em]">{t(`items.${n}.min`)}</p>
                </div>
              </Pop>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
