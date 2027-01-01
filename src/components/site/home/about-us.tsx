import { useTranslations } from 'next-intl'
import { ClipLoop } from '../clip-loop'
import { Doodle } from '../doodle'
import { Pop } from '../motion'
import { PillLink } from '../pill'
import { Eyebrow } from '../tape'

const list = [
  { key: 'ai', doodle: 'chat' },
  { key: 'tutor', doodle: 'onlineVideoCall' },
  { key: 'course', doodle: 'completeBeginners' },
  { key: 'explain', doodle: 'nativeSpeaking' },
] as const

export function AboutUs() {
  const t = useTranslations('site.about')
  return (
    <section className="site-section bg-muted">
      <div className="site-wrap flex flex-col gap-10 lg:gap-12">
        <div className="flex flex-col gap-4">
          <Eyebrow>{t('eyebrow')}</Eyebrow>
          <h2 className="type-h2">{t('title')}</h2>
        </div>
        <p className="type-lead max-w-[41rem] lg:ml-[21%]">{t('lead')}</p>
        <div className="relative">
          <Pop inView from={{ opacity: 0, scale: 0 }} rotate={28} bounce={0.5} className="absolute -top-16 right-2 hidden text-[#edbf05] sm:block">
            <Doodle name="burst" className="size-26" />
          </Pop>
          <ClipLoop name="tutor" label={t('clip')} className="aspect-[4/3] w-full rounded-[24px] md:aspect-[1120/630] md:rounded-[32px]" />
          <p className="mt-3 text-sm text-muted-foreground">{t('clipNote')}</p>
          <dl className="mt-8 grid gap-8 text-center sm:grid-cols-3 sm:gap-6">
            {(['levels', 'hours', 'minutes'] as const).map((key) => (
              <div key={key} className="flex flex-col-reverse gap-3">
                <dt className="text-sm font-semibold">{t(`facts.${key}.label`)}</dt>
                <dd className="type-h2">{t(`facts.${key}.value`)}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="grid gap-10 lg:grid-cols-[30rem_1fr]">
          <div className="flex min-h-72 flex-col justify-center gap-3 rounded-[16px] bg-secondary p-8">
            <Doodle name="quote" className="size-10 text-primary" />
            <p className="type-lead">{t('quote')}</p>
          </div>
          <div className="flex flex-col gap-8">
            <p>{t('body')}</p>
            <div>
              <h3 className="text-sm font-semibold text-muted-foreground">{t('listTitle')}</h3>
              <dl className="mt-4 grid gap-x-8 gap-y-5 sm:grid-cols-2">
                {list.map(({ key, doodle }) => (
                  <div key={key} className="flex items-start gap-3">
                    <Doodle name={doodle} className="size-11 text-primary" />
                    <div>
                      <dt className="text-sm text-muted-foreground">{t(`list.${key}.label`)}</dt>
                      <dd className="font-semibold">{t(`list.${key}.value`)}</dd>
                    </div>
                  </div>
                ))}
              </dl>
            </div>
            <PillLink href="/about" tone="dark">{t('cta')}</PillLink>
          </div>
        </div>
      </div>
    </section>
  )
}
