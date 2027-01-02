import type { Metadata } from 'next'
import { M_PLUS_2 } from 'next/font/google'
import { NextIntlClientProvider } from 'next-intl'
import { getMessages, setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'
import { routing } from '@/i18n/routing'
import '@/app/globals.css'

// One variable family covers Japanese and English, so mixed sentences share a
// baseline and weight.
const mPlus2 = M_PLUS_2({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'AI英会話・オンライン英語学習 | Blue Connect Eikaiwa',
  description: 'AIパートナーとリアル講師で英語力アップ。24時間練習OK、月額¥2,980から。小学生からビジネスまで。無料で始めよう。',
  openGraph: {
    title: 'AI英会話・オンライン英語学習 | Blue Connect Eikaiwa',
    description: 'AIパートナーとリアル講師で英語力アップ。24時間練習OK、月額¥2,980から。',
    type: 'website',
    siteName: 'Blue Connect Eikaiwa',
  },
}

export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params

  if (!routing.locales.includes(locale as (typeof routing.locales)[number])) {
    notFound()
  }

  setRequestLocale(locale)
  const messages = await getMessages()
  // The public pages render on the server, so the browser only needs the parts
  // of their copy that interactive pieces read.
  const { common, nav, speak, clip, auth, contactPage } = messages.site
  const clientMessages = { ...messages, site: { common, nav, speak, clip, auth, contactPage } }

  return (
    <html lang={locale} className={mPlus2.variable} suppressHydrationWarning>
      <body className="min-h-screen font-sans antialiased">
        <script dangerouslySetInnerHTML={{ __html: `
          try {
            const theme = localStorage.getItem('theme');
            if (theme === 'dark') document.documentElement.classList.add('dark');
          } catch(e) {}
        ` }} />
        <NextIntlClientProvider messages={clientMessages}>
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
