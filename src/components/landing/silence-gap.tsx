import { useTranslations } from 'next-intl'

export function SilenceGap() {
  const t = useTranslations('landing.gap')

  return (
    <section className="bg-ink text-ink-foreground">
      <div className="mx-auto max-w-6xl px-5 py-20 md:py-32">
        <h2 className="max-w-4xl text-4xl leading-tight font-bold tracking-tight md:text-6xl">{t('title')}</h2>
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink-muted">{t('body')}</p>

        <figure className="mt-16 md:mt-24">
          <figcaption className="sr-only">{t('example')}</figcaption>
          <div className="grid gap-8 md:grid-cols-[auto_1fr_auto] md:items-center md:gap-10">
            <p lang="en" className="max-w-60 text-2xl leading-snug font-semibold">{t('ask')}</p>
            <div className="relative flex flex-col gap-3 border-y border-dashed border-ink-muted/50 py-8 md:h-60 md:gap-0 md:py-0">
              <p className="text-xl text-ink-muted md:absolute md:top-7 md:left-4">{t('thoughts.1')}</p>
              <p className="self-center text-2xl text-ink-muted md:absolute md:top-[42%] md:left-[28%]">{t('thoughts.2')}</p>
              <p className="self-end text-lg text-ink-muted md:absolute md:right-4 md:bottom-6">{t('thoughts.3')}</p>
              <p className="absolute -top-3 left-0 bg-ink pr-3 text-sm font-medium">{t('silence')}</p>
            </div>
            <p lang="en" className="justify-self-end text-2xl leading-snug font-semibold md:justify-self-auto">{t('answer')}</p>
          </div>

          <div className="mt-16 md:mt-24">
            <p className="text-lg text-ink-muted">{t('meant')}</p>
            <p lang="en" className="mt-3 max-w-4xl text-3xl leading-snug font-semibold text-balance underline decoration-ink-line decoration-[5px] underline-offset-[10px] md:text-5xl md:leading-[1.35]">
              {t('full')}
            </p>
          </div>
        </figure>
      </div>
    </section>
  )
}
