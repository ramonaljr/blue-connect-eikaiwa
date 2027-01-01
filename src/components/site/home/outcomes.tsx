import Image from 'next/image'
import type { StaticImageData } from 'next/image'
import { useTranslations } from 'next-intl'
import listen from '@/assets/site/listen.webp'
import longer from '@/assets/site/longer.webp'
import next from '@/assets/site/next.webp'
import phone from '@/assets/site/phone.webp'
import pronounce from '@/assets/site/pronounce.webp'
import translate from '@/assets/site/translate.webp'
import travel from '@/assets/site/travel.webp'
import work from '@/assets/site/work.webp'
import { cn } from '@/lib/utils'
import { Doodle } from '../doodle'
import type { DoodleName } from '../doodle'
import { Parallax } from '../motion'
import { PinnedRow } from '../pinned-row'
import { SectionHead } from '../section'

type Look = 'below' | 'over' | 'above'

const cards = [
  { key: 'translate', photo: translate, doodle: 'chat', look: 'below' },
  { key: 'listen', photo: listen, doodle: 'heart', look: 'over' },
  { key: 'pronounce', photo: pronounce, doodle: 'nativeSpeaking', look: 'above' },
  { key: 'next', photo: next, doodle: 'star', look: 'below' },
  { key: 'longer', photo: longer, doodle: 'conversation', look: 'over' },
  { key: 'travel', photo: travel, doodle: 'travelers', look: 'above' },
  { key: 'work', photo: work, doodle: 'professionals', look: 'below' },
  { key: 'phone', photo: phone, doodle: 'smile', look: 'over' },
] as const satisfies readonly { key: string; photo: StaticImageData; doodle: DoodleName; look: Look }[]

export function Outcomes() {
  const t = useTranslations('site.outcomes')
  const tc = useTranslations('site.common')
  return (
    <section className="site-section bg-muted">
      <div className="site-wrap flex flex-col gap-10">
        <SectionHead eyebrow={t('eyebrow')} title={t('title')} body={t('body')} />
        <PinnedRow
          label={t('label')}
          previous={tc('previous')}
          next={tc('next')}
          items={cards.map(({ key, photo, doodle, look }) => ({
            key,
            node: (
              <article
                className={cn(
                  'relative flex h-[26rem] flex-col overflow-hidden rounded-[20px] border-[5px] border-white bg-white md:h-[min(35rem,calc(100dvh-14rem))]',
                  look === 'above' && 'flex-col-reverse'
                )}
              >
                <div className="relative min-h-0 flex-1 overflow-hidden rounded-[16px]">
                  <Parallax y={20} className="absolute inset-0">
                    <Image src={photo} alt={t(`cards.${key}.photo`)} fill sizes="(min-width: 730px) 600px, 82vw" className="object-cover object-[50%_35%]" />
                  </Parallax>
                  <Doodle name={doodle} className="absolute top-3 right-3 size-14 text-white drop-shadow-[0_1px_6px_rgb(0_0_0/0.45)] md:size-16" />
                  {look === 'over' && <div aria-hidden="true" className="absolute inset-0 bg-linear-to-b from-ink/0 from-40% to-ink/90" />}
                </div>
                <div className={cn('flex flex-col gap-2 p-5 md:p-6', look === 'over' ? 'absolute inset-x-0 bottom-0 text-white' : 'bg-muted')}>
                  <h3 className="type-h3">{t(`cards.${key}.title`)}</h3>
                  <p className={look === 'over' ? 'text-ink-muted' : 'text-muted-foreground'}>{t(`cards.${key}.body`)}</p>
                </div>
              </article>
            ),
          }))}
        />
      </div>
    </section>
  )
}
