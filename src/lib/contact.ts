import { z } from 'zod'

export const contactTopics = ['start', 'courses', 'ai', 'tutor', 'billing', 'privacy', 'other'] as const
export const contactLevels = ['unknown', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const

export const contactSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().max(254).pipe(z.email()),
  topic: z.enum(contactTopics),
  level: z.enum(contactLevels),
  message: z.string().trim().min(10).max(4000),
})

export type ContactField = 'name' | 'email' | 'message'
export type ContactState =
  | { status: 'idle' | 'sent' }
  | { status: 'error'; error: ContactField | 'limit' | 'failed' }

// Until both are set there is nowhere to deliver a message, so the form is shown closed.
export function contactIsOpen() {
  return Boolean(process.env.CONTACT_EMAIL && process.env.RESEND_API_KEY)
}
