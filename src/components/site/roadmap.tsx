import { useTranslations } from 'next-intl'
import { FileCheck2, WalletCards } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Doodle } from './doodle'
import { Pop, RisingPanel } from './motion'
import { PillLink } from './pill'
import { SectionHead } from './section'

const levels = [
  { key: 'a1', rise: 'lg:mt-52', color: '#4b5573' },
  { key: 'a2', rise: 'lg:mt-39', color: '#41558f' },
  { key: 'b1', rise: 'lg:mt-26', color: '#3553a9' },
  { key: 'b2', rise: 'lg:mt-13', color: '#2c54c6' },
  { key: 'c1', rise: 'lg:mt-0', color: 'var(--primary)' },
] as const

export function Roadmap() {
  const t = useTranslations('site.roadmap')
  return (
    <section className="site-section bg-deep text-white">
      <div className="site-wrap flex flex-col gap-10">
        <SectionHead onDark eyebrow={t('eyebrow')} title={t('title')} body={t('body')} />
        <div className="relative">
          <Pop inView from={{ opacity: 0, scale: 0 }} rotate={12} bounce={0.5} className="absolute top-2 left-[43%] hidden text-tape lg:block">
            <Doodle name="arrowUp" className="size-22" />
          </Pop>
          <ol className="grid gap-3 lg:grid-cols-5 lg:items-stretch lg:gap-2">
            {levels.map(({ key, rise, color }, index) => (
              <li key={key} className={cn('relative isolate flex flex-col overflow-clip rounded-[20px]', rise)}>
                <RisingPanel delay={index * 0.06} className="rounded-[20px]" style={{ background: color }} />
                <p className="px-5 pt-5 text-right text-[3.25rem] leading-none font-extrabold tracking-[-0.04em] text-accent max-lg:text-left">{t(`levels.${key}.code`)}</p>
                <div className="flex flex-1 flex-col justify-end px-4 pt-8 pb-5 lg:min-h-54">
                  <h3 className="type-h3">{t(`levels.${key}.title`)}</h3>
                  <p className="mt-2 text-sm text-white/90">{t(`levels.${key}.body`)}</p>
                </div>
                <div className="m-1.5 rounded-[16px] bg-white p-3.5 text-ink lg:min-h-30">
                  <p className="type-tag">{t('can')}</p>
                  <p className="mt-1.5 text-sm text-muted-foreground">{t(`levels.${key}.can`)}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <p className="text-center text-sm text-white/75">{t('note')}</p>
        <div className="relative grid items-center gap-6 rounded-[16px] bg-white p-6 text-ink md:p-8 lg:grid-cols-[1.4fr_0.9fr_auto] lg:gap-8">
          <div>
            <Doodle name="curvedArrow" className="-mt-2 -ml-2 size-14 rotate-[105deg]" />
            <h3 className="type-h3 mt-1">{t('testTitle')}</h3>
            <p className="mt-2 text-sm text-muted-foreground">{t('testBody')}</p>
          </div>
          <ul className="flex flex-col gap-3 text-sm">
            <li className="flex items-center gap-3"><FileCheck2 className="size-5 text-primary" aria-hidden="true" />{t('testFact1')}</li>
            <li className="flex items-center gap-3"><WalletCards className="size-5 text-primary" aria-hidden="true" />{t('testFact2')}</li>
          </ul>
          <PillLink href="/signup">{t('testCta')}</PillLink>
        </div>
      </div>
    </section>
  )
}
