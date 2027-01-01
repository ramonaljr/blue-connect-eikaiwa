import { setRequestLocale } from 'next-intl/server'
import { LegalPage } from '@/components/site/legal-page'
import { legalText, privacy } from '@/content/legal'
import { siteMetadata } from '@/lib/site-metadata'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props) {
  return siteMetadata((await params).locale, 'privacy')
}

export default async function PrivacyPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  return <LegalPage page="privacy" sections={legalText(privacy, locale)} />
}
