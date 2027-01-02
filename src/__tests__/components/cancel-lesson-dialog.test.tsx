import { render, screen } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import { describe, expect, it, vi } from 'vitest'
import en from '@/messages/en.json'
import ja from '@/messages/ja.json'

vi.mock('@/i18n/navigation', () => ({ useRouter: () => ({ refresh: vi.fn() }) }))
vi.mock('@/lib/actions/lessons', () => ({ cancelLesson: vi.fn() }))

import { CancelLessonDialog } from '@/components/lessons/cancel-lesson-dialog'

function open(hours: number, locale: 'en' | 'ja') {
  render(
    <NextIntlClientProvider locale={locale} messages={locale === 'en' ? en : ja}>
      <CancelLessonDialog
        lessonId="lesson-1"
        scheduledAt={new Date(Date.now() + hours * 60 * 60 * 1000).toISOString()}
        open
        onOpenChange={() => {}}
      />
    </NextIntlClientProvider>
  )
}

describe('the cancel dialog promises what cancelling does', () => {
  it('promises the credit back 24 hours or more ahead', () => {
    open(25, 'en')
    expect(screen.getByText('You get the full credit back.')).toBeInTheDocument()
  })

  it.each([['en', /less than 24 hours.*no credit/], ['ja', /24時間.*戻りません/]] as const)(
    'says no credit comes back 3 hours ahead (%s)',
    (locale, text) => {
      open(3, locale)
      expect(screen.getByText(text)).toBeInTheDocument()
      expect(screen.queryByText(/50/)).not.toBeInTheDocument()
    }
  )
})
