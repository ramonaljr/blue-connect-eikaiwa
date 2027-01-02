import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import en from '@/messages/en.json'
import ja from '@/messages/ja.json'

vi.mock('@/i18n/navigation', () => ({
  Link: ({ href, children, ...props }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...props}>{children}</a>
  ),
  usePathname: () => '/',
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
}))
vi.mock('@/lib/actions/missions', () => ({ claimMissionReward: vi.fn() }))

import { Screen } from '@/components/site/home/dashboard-preview/screen'

const expected = {
  home: { en: /Yuki/, ja: /ゆき/ },
  courses: { en: /Daily Conversation/, ja: /日常会話/ },
  chat: { en: /Job interview practice/, ja: /面接の練習/ },
  progress: { en: /Ordering at a restaurant/, ja: /レストランでの注文/ },
  tutors: { en: /Daniel/, ja: /Daniel/ },
} as const

describe('landing page dashboard preview', () => {
  for (const [name, text] of Object.entries(expected)) {
    for (const locale of ['en', 'ja'] as const) {
      it(`draws the ${name} screen in ${locale}`, () => {
        const errors = vi.fn()
        render(
          <NextIntlClientProvider locale={locale} messages={locale === 'en' ? en : ja} timeZone="Asia/Tokyo" onError={errors}>
            <Screen name={name as keyof typeof expected} />
          </NextIntlClientProvider>
        )
        expect(screen.getAllByText(text[locale]).length).toBeGreaterThan(0)
        expect(errors).not.toHaveBeenCalled()
      })
    }
  }
})
