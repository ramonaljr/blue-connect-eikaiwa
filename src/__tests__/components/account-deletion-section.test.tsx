import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import en from '@/messages/en.json'
import ja from '@/messages/ja.json'

const request = vi.hoisted(() => vi.fn())
const cancel = vi.hoisted(() => vi.fn())
const toast = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn() }))
vi.mock('@/lib/actions/account-deletion', () => ({
  requestAccountDeletion: request,
  cancelAccountDeletion: cancel,
}))
vi.mock('sonner', () => ({ toast }))

import { AccountDeletionSection } from '@/components/settings/account-deletion-section'

function show(scheduledFor: string | null, locale: 'en' | 'ja' = 'en') {
  render(
    <NextIntlClientProvider locale={locale} messages={locale === 'en' ? en : ja} timeZone="Asia/Tokyo">
      <AccountDeletionSection scheduledFor={scheduledFor} />
    </NextIntlClientProvider>
  )
}

beforeEach(() => vi.clearAllMocks())

describe('AccountDeletionSection', () => {
  it('shows the date and a way to cancel once deletion is scheduled', async () => {
    cancel.mockResolvedValue({ success: true })
    show('2027-01-31T00:00:00.000Z')
    expect(screen.getByText(/January 31, 2027/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Keep my account' }))
    await waitFor(() => expect(screen.getByRole('button', { name: 'Delete Account' })).toBeInTheDocument())
  })

  it('needs DELETE typed, then switches to the scheduled state', async () => {
    request.mockResolvedValue({ scheduledFor: '2027-01-31T00:00:00.000Z' })
    show(null)
    fireEvent.click(screen.getByRole('button', { name: 'Delete Account' }))
    const confirm = await screen.findByRole('button', { name: 'Schedule deletion' })
    expect(confirm).toBeDisabled()
    fireEvent.change(screen.getByPlaceholderText('DELETE'), { target: { value: 'DELETE' } })
    fireEvent.click(confirm)
    expect(await screen.findByText(/January 31, 2027/)).toBeInTheDocument()
  })

  it('explains what to do when a lesson is still booked', async () => {
    request.mockResolvedValue({ error: 'upcoming_lessons' })
    show(null, 'ja')
    fireEvent.click(screen.getByRole('button', { name: 'アカウントを削除' }))
    fireEvent.change(await screen.findByPlaceholderText('DELETE'), { target: { value: 'DELETE' } })
    fireEvent.click(screen.getByRole('button', { name: '削除を予約する' }))
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith(expect.stringContaining('レッスン')))
  })
})
