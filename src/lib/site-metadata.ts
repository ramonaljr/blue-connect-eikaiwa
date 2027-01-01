import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'

type SitePage = 'home' | 'courses' | 'tutors' | 'pricing' | 'about' | 'blog' | 'contact' | 'privacy' | 'terms'

export async function siteMetadata(locale: string, page: SitePage): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: 'site.meta' })
  const name = t(`${page}.title`)
  const title = page === 'home' ? name : `${name} | Blue Connect Eikaiwa`
  const description = t(`${page}.description`)
  return { title, description, openGraph: { title, description, type: 'website', siteName: 'Blue Connect Eikaiwa' } }
}
