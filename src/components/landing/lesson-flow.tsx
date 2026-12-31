import Image from 'next/image'
import { useTranslations } from 'next-intl'
import learner from '@/assets/landing/learner.jpg'
import { ClipLoop } from './clip-loop'

const phases = ['before', 'during', 'after'] as const

export function LessonFlow() {
  const t = useTranslations('landing.lesson')

  return (
    <div className="grid gap-12 lg:grid-cols-[1.35fr_1fr] lg:items-center lg:gap-16">
      <figure>
        <div className="overflow-hidden rounded-[2rem] bg-ink text-ink-foreground">
          <div className="relative">
            <ClipLoop name="tutor" label={t('mock.tutorClip')} className="aspect-[4/3] md:aspect-[16/10]" />
            <p className="absolute top-3 left-3 rounded-full bg-ink/70 px-4 py-2 font-medium">{t('mock.tutor')}</p>
            <div className="absolute right-3 bottom-3 w-28 overflow-hidden rounded-2xl border-2 border-ink-foreground md:w-44">
              <Image src={learner} alt={t('mock.learnerPhoto')} sizes="11rem" className="aspect-[4/3] object-cover" />
            </div>
          </div>
          <div className="grid gap-6 p-6 md:grid-cols-[1.2fr_1fr] md:gap-8 md:p-8">
            <p lang="en" className="max-w-[17ch] text-2xl leading-tight font-semibold md:text-3xl">{t('mock.speaking')}</p>
            <div>
              <p className="font-semibold">{t('mock.notes')}</p>
              <ul className="mt-2 divide-y divide-ink-muted/30 text-ink-muted">
                {(['note1', 'note2', 'note3'] as const).map((key) => (
                  <li key={key} className="py-2.5">{t(`mock.${key}`)}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
        <figcaption className="mt-3 text-sm text-muted-foreground">{t('mock.example')}</figcaption>
      </figure>

      <ol className="flex flex-col gap-9">
        {phases.map((key) => (
          <li key={key}>
            <p className="font-medium text-primary">{t(`phases.${key}.when`)}</p>
            <h3 className="mt-1 text-2xl font-bold">{t(`phases.${key}.title`)}</h3>
            <p className="mt-2 leading-relaxed text-muted-foreground">{t(`phases.${key}.body`)}</p>
          </li>
        ))}
      </ol>
    </div>
  )
}
