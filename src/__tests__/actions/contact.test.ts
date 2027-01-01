import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const send = vi.fn()
const incr = vi.fn()

vi.mock('resend', () => ({ Resend: class { emails = { send } } }))
vi.mock('@upstash/redis', () => ({ Redis: class { incr = incr; expire = vi.fn() } }))
vi.mock('next/headers', () => ({ headers: async () => new Headers({ 'x-forwarded-for': '203.0.113.7' }) }))
vi.mock('@/lib/observability', () => ({ captureException: vi.fn() }))

import { sendContactMessage } from '@/lib/actions/contact'

function form(values: Record<string, string> = {}) {
  const data = new FormData()
  const all = { name: 'Hana', email: 'hana@example.com', topic: 'courses', level: 'unknown', message: 'Which course should I start with?', website: '', ...values }
  Object.entries(all).forEach(([key, value]) => data.set(key, value))
  return data
}
const run = (values?: Record<string, string>) => sendContactMessage({ status: 'idle' }, form(values))

beforeEach(() => {
  vi.stubEnv('CONTACT_EMAIL', 'team@example.com')
  vi.stubEnv('RESEND_API_KEY', 'test')
  vi.stubEnv('UPSTASH_REDIS_REST_URL', '')
  send.mockReset().mockResolvedValue({ error: null })
  incr.mockReset()
})
afterEach(() => vi.unstubAllEnvs())

describe('sendContactMessage', () => {
  it('delivers to the configured inbox with the visitor as reply-to', async () => {
    expect(await run()).toEqual({ status: 'sent' })
    expect(send).toHaveBeenCalledWith(expect.objectContaining({ to: 'team@example.com', replyTo: 'hana@example.com' }))
  })

  it('never says a message was sent when no inbox is configured', async () => {
    vi.stubEnv('CONTACT_EMAIL', '')
    expect(await run()).toEqual({ status: 'error', error: 'failed' })
    expect(send).not.toHaveBeenCalled()
  })

  it.each([
    ['name', { name: ' ' }],
    ['email', { email: 'hana@' }],
    ['message', { message: 'Hi' }],
  ])('names the field that needs fixing: %s', async (field, values) => {
    expect(await run(values)).toEqual({ status: 'error', error: field })
    expect(send).not.toHaveBeenCalled()
  })

  it('drops automated submissions', async () => {
    await run({ website: 'https://spam.example' })
    expect(send).not.toHaveBeenCalled()
  })

  it('reports a failed delivery', async () => {
    send.mockResolvedValue({ error: { message: 'nope' } })
    expect(await run()).toEqual({ status: 'error', error: 'failed' })
  })

  it('stops after five messages an hour from one address', async () => {
    vi.stubEnv('UPSTASH_REDIS_REST_URL', 'https://redis.example')
    vi.stubEnv('UPSTASH_REDIS_REST_TOKEN', 'test')
    incr.mockResolvedValue(6)
    expect(await run()).toEqual({ status: 'error', error: 'limit' })
    expect(send).not.toHaveBeenCalled()
  })
})
