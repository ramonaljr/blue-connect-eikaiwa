import { useTranslations } from 'next-intl'
import type { legalText } from '@/content/legal'
import { PillLink } from './pill'

export function LegalPage({ page, sections }: { page: 'privacy' | 'terms'; sections: ReturnType<typeof legalText> }) {
  const t = useTranslations('site')
  const wrap = 'mx-auto w-full max-w-[55rem] px-5'
  return (
    <>
      <div className="bg-muted pt-32 pb-14 lg:pt-38 lg:pb-20">
        <header className={wrap}>
          <h1 className="type-h2">{t(`meta.${page}.title`)}</h1>
          <p className="mt-4 text-muted-foreground">{t(`meta.${page}.description`)}</p>
          <p className="mt-3 text-sm text-muted-foreground">{t('legal.updated')}</p>
        </header>
      </div>
      <div className={`${wrap} py-14 lg:py-20`}>
        <p className="mb-10 rounded-[14px] border border-[#e2c33a] bg-[#fff9d6] p-5">{t('legal.draft')}</p>
        {sections.map((section) => (
          <section key={section.heading} className="border-b border-border py-9 first-of-type:pt-0 last-of-type:border-0">
            <h2 className="type-h3">{section.heading}</h2>
            {section.body.map((paragraph) => <p key={paragraph} className="mt-3 text-muted-foreground">{paragraph}</p>)}
            {section.list && (
              <ul className="mt-4 flex list-disc flex-col gap-2 pl-5 text-muted-foreground marker:text-primary">
                {section.list.map((item) => <li key={item}>{item}</li>)}
              </ul>
            )}
          </section>
        ))}
      </div>
      <div className="bg-muted pt-6 pb-14 lg:pb-24">
        <div className={wrap}>
          <div className="flex flex-col items-start gap-4 rounded-[20px] bg-ink p-8 text-white">
            <p className="type-tag text-white/75">{t('legal.contactLabel')}</p>
            <h2 className="type-h3">Blue Connect Eikaiwa</h2>
            <p className="text-ink-muted">{t('legal.contactBody')}</p>
            <PillLink href="/contact" tone="light">{t('legal.contactLink')}</PillLink>
          </div>
        </div>
      </div>
    </>
  )
}
