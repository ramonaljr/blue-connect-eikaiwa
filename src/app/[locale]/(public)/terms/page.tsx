import { setRequestLocale } from 'next-intl/server'
import { LegalPage } from '@/components/site/legal-page'
import { legalText, terms } from '@/content/legal'
import { siteMetadata } from '@/lib/site-metadata'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props) {
  return siteMetadata((await params).locale, 'terms')
}

export default async function TermsPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  return <LegalPage page="terms" sections={legalText(terms, locale)} />
}
