'use server'

import { headers } from 'next/headers'
import { Redis } from '@upstash/redis'
import { Resend } from 'resend'
import { contactIsOpen, contactSchema, type ContactField, type ContactState } from '@/lib/contact'
import { captureException } from '@/lib/observability'

const PER_HOUR = 5

async function overLimit(): Promise<boolean> {
  const url = process.env.UPSTASH_REDIS_REST_URL
  const token = process.env.UPSTASH_REDIS_REST_TOKEN
  if (!url || !token) return false
  const ip = (await headers()).get('x-forwarded-for')?.split(',')[0].trim() ?? 'unknown'
  const redis = new Redis({ url, token })
  const key = `contact:${ip}`
  const count = await redis.incr(key)
  if (count === 1) await redis.expire(key, 3600)
  return count > PER_HOUR
}

export async function sendContactMessage(_previous: ContactState, formData: FormData): Promise<ContactState> {
  if (!contactIsOpen()) return { status: 'error', error: 'failed' }
  // People never see this field, so only an automated form filler completes it.
  if (formData.get('website')) return { status: 'sent' }

  const parsed = contactSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) {
    const field = parsed.error.issues[0].path[0]
    return { status: 'error', error: field === 'name' || field === 'email' || field === 'message' ? (field as ContactField) : 'failed' }
  }

  const { name, email, topic, level, message } = parsed.data
  try {
    if (await overLimit()) return { status: 'error', error: 'limit' }
    const { error } = await new Resend(process.env.RESEND_API_KEY!).emails.send({
      from: 'Blue Connect Eikaiwa <noreply@blueconnect.jp>',
      to: process.env.CONTACT_EMAIL!,
      replyTo: email,
      subject: `お問い合わせ (${topic})`,
      text: `お名前: ${name}\nメール: ${email}\nご用件: ${topic}\nレベル: ${level}\n\n${message}`,
    })
    if (error) throw new Error(error.message)
    return { status: 'sent' }
  } catch (err) {
    captureException(err, { scope: 'sendContactMessage' })
    return { status: 'error', error: 'failed' }
  }
}
