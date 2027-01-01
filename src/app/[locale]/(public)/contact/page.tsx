import Image from 'next/image'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import photo from '@/assets/site/pronounce.webp'
import { ContactForm } from '@/components/site/contact-form'
import { Doodle } from '@/components/site/doodle'
import { Pop } from '@/components/site/motion'
import { PillLink } from '@/components/site/pill'
import { WavyMarquee } from '@/components/site/wavy-marquee'
import { Link } from '@/i18n/navigation'
import { contactIsOpen } from '@/lib/contact'
import { siteMetadata } from '@/lib/site-metadata'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props) {
  return siteMetadata((await params).locale, 'contact')
}

export default async function ContactPage({ params }: Props) {
  setRequestLocale((await params).locale)
  const t = await getTranslations('site.contactPage')
  const ts = await getTranslations('site')

  return (
    <>
      <div className="site-wrap pt-32 pb-14 lg:pt-42 lg:pb-20">
        <Pop from={{ scale: 0 }} bounce={0.5} className="w-fit"><Doodle name="nativeSpeaking" className="size-18" /></Pop>
        <h1 className="type-display mt-4">{t('title')}</h1>
        <p className="mt-5 max-w-138 text-muted-foreground">{t('body')}</p>
      </div>
      <div className="bg-ink pt-14 text-white lg:pt-24">
        <div className="site-wrap grid gap-10 lg:grid-cols-[27rem_1fr]">
          <div className="flex flex-col gap-10">
            <div className="rounded-[20px] border-4 border-[#6d789a] bg-[#4d5876] p-5">
              <div className="flex items-center gap-5 border-b border-white/25 pb-7">
                <Image src={photo} alt={t('card.photo')} sizes="120px" className="size-30 rounded-[14px] object-cover" />
                <div className="text-sm text-white/90">
                  <p className="type-h3 text-white">{t('card.title')}</p>
                  <p className="mt-2">{t('card.line1')}</p>
                  <p>{t('card.line2')}</p>
                </div>
              </div>
              <h2 className="type-tag mt-6">{t('card.label')}</h2>
              <ol className="my-5 flex flex-col gap-5">
                {(['s1', 's2'] as const).map((key, index) => (
                  <li key={key} className="grid grid-cols-[4rem_1fr]">
                    <span aria-hidden="true" className="text-xl font-semibold text-white/75">0{index + 1}</span>
                    <div>
                      <h3 className="font-bold">{t(`card.${key}`)}</h3>
                      <p className="mt-1 text-sm text-white/90">{t(`card.${key}b`)}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <PillLink href="/signup" tone="light">{t('card.cta')}</PillLink>
            </div>
            <div>
              <p className="text-sm font-semibold">{t('faqLine')}</p>
              <Link href="/pricing" className="type-h3 mt-2 inline-flex min-h-11 items-center rounded-sm outline-none hover:text-tape focus-visible:ring-3 focus-visible:ring-white">{t('faqLink')}</Link>
            </div>
          </div>
          <div className="rounded-[20px] bg-white p-6 text-ink md:p-10">
            <ContactForm open={contactIsOpen()} />
          </div>
        </div>
        <div className="mt-6">
          <WavyMarquee words={ts.raw('marquee') as string[]} wavelength={760} />
        </div>
      </div>
    </>
  )
}
