import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { Captions, MessageSquareText, Mic, PhoneOff, ScreenShare, Smile, Users } from 'lucide-react'
import photo from '@/assets/site/cta.webp'
import { Parallax } from './motion'
import { PillLink } from './pill'
import { Eyebrow } from './tape'

const tools = [Mic, Users, MessageSquareText, ScreenShare, Captions, Smile]

export function FinalCta() {
  const t = useTranslations('site')
  return (
    <section className="relative isolate overflow-hidden bg-ink text-white">
      <Parallax y={30} className="absolute inset-0 -z-20">
        <Image src={photo} alt={t('cta.photo')} fill sizes="100vw" className="-scale-x-100 object-cover object-[40%_30%]" />
      </Parallax>
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-t from-ink via-ink/75 to-ink/35 md:bg-linear-to-r md:from-ink md:from-25% md:via-ink/70 md:to-ink/5" />
      <div className="site-wrap flex min-h-[36rem] flex-col justify-end pt-64 pb-28 md:min-h-[40.625rem] md:justify-center md:py-24">
        <div className="flex max-w-150 flex-col items-start gap-6">
          <Eyebrow>{t('cta.eyebrow')}</Eyebrow>
          <h2 className="type-h2">{t('cta.title')}</h2>
          <p className="text-ink-muted">{t('cta.body')}</p>
          <PillLink href="/signup" tone="light">{t('common.start')}</PillLink>
        </div>
      </div>
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 bg-ink/80">
        <div className="site-wrap flex h-14 items-center justify-center gap-8 text-white/60 md:gap-12">
          {tools.map((Tool, index) => <Tool key={index} className="size-5" />)}
          <PhoneOff className="size-5 text-[#ff6b6b]" />
        </div>
      </div>
    </section>
  )
}
