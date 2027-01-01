import { setRequestLocale } from 'next-intl/server'
import { SiteFooter } from '@/components/site/site-footer'
import { SiteHeader } from '@/components/site/site-header'
import { SiteShell } from '@/components/site/site-shell'

export default async function PublicLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  setRequestLocale(locale)

  return (
    <SiteShell>
      <SiteHeader />
      <main id="main">{children}</main>
      <SiteFooter />
    </SiteShell>
  )
}
