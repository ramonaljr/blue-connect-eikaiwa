'use client'

import { startTransition as startSend, useActionState } from 'react'
import { useTranslations } from 'next-intl'
import { ChevronDown } from 'lucide-react'
import { sendContactMessage } from '@/lib/actions/contact'
import { contactLevels, contactTopics, type ContactField } from '@/lib/contact'
import { cn } from '@/lib/utils'

const field =
  'w-full rounded-[12px] border border-input bg-white px-4 text-base outline-none placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-ring/30 aria-invalid:border-destructive'

export function ContactForm({ open }: { open: boolean }) {
  const t = useTranslations('site.contactPage.form')
  const [state, action, pending] = useActionState(sendContactMessage, { status: 'idle' })
  const wrong = state.status === 'error' ? state.error : null

  if (state.status === 'sent') {
    return (
      <div role="status" className="flex min-h-80 flex-col justify-center">
        <h2 className="type-h3">{t('sentTitle')}</h2>
        <p className="mt-3">{t('sentBody')}</p>
      </div>
    )
  }

  const check = (name: ContactField) => ({
    'aria-invalid': wrong === name || undefined,
    'aria-describedby': wrong === name ? 'contact-error' : undefined,
  })
  const error = (name: ContactField) =>
    wrong === name && <p id="contact-error" role="alert" className="text-sm text-destructive">{t(`errors.${name}`)}</p>
  const required = <span className="ml-1.5 text-xs font-normal text-muted-foreground">{t('required')}</span>

  return (
    <form
      // onSubmit keeps what was typed when the server sends an error back.
      onSubmit={(event) => {
        event.preventDefault()
        const data = new FormData(event.currentTarget)
        startSend(() => action(data))
      }}
      className="flex flex-col gap-5"
    >
      <div>
        <h2 className="type-h3">{t('title')}</h2>
        <p className="mt-2">{t('body')}</p>
      </div>
      {!open && <p className="rounded-[12px] border border-[#e2c33a] bg-[#fff9d6] p-4 text-sm">{t('closed')}</p>}
      <div className="flex flex-col gap-2">
        <label htmlFor="contact-name" className="text-sm font-semibold">{t('name')}{required}</label>
        <input id="contact-name" name="name" autoComplete="name" required maxLength={100} className={cn(field, 'h-12')} {...check('name')} />
        {error('name')}
      </div>
      <div className="flex flex-col gap-2">
        <label htmlFor="contact-email" className="text-sm font-semibold">{t('email')}{required}</label>
        <input id="contact-email" name="email" type="email" autoComplete="email" required maxLength={254} className={cn(field, 'h-12')} {...check('email')} />
        {error('email')}
      </div>
      {([
        { name: 'topic', options: contactTopics.map((value) => ({ value, label: t(`topics.${value}`) })) },
        { name: 'level', options: contactLevels.map((value) => ({ value, label: value === 'unknown' ? t('unknown') : value })) },
      ] as const).map(({ name, options }) => (
        <div key={name} className="flex flex-col gap-2">
          <label htmlFor={`contact-${name}`} className="text-sm font-semibold">{t(name)}</label>
          <div className="relative">
            <select id={`contact-${name}`} name={name} className={cn(field, 'h-12 appearance-none pr-10')}>
              {options.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
            </select>
            <ChevronDown className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2" aria-hidden="true" />
          </div>
        </div>
      ))}
      <div className="flex flex-col gap-2">
        <label htmlFor="contact-message" className="text-sm font-semibold">{t('message')}{required}</label>
        <textarea id="contact-message" name="message" required minLength={10} maxLength={4000} rows={5} placeholder={t('messageHint')} className={cn(field, 'py-3')} {...check('message')} />
        {error('message')}
      </div>
      <div className="hidden" aria-hidden="true">
        <label htmlFor="contact-website">Website</label>
        <input id="contact-website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      {(wrong === 'limit' || wrong === 'failed') && <p role="alert" className="text-sm text-destructive">{t(`errors.${wrong}`)}</p>}
      <button
        type="submit"
        disabled={!open || pending}
        className="min-h-13 rounded-full bg-primary px-6 font-bold text-white outline-none transition-colors hover:bg-[#1c49cb] focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-[#d9dfec] disabled:text-[#4b5369]"
      >
        {t(pending ? 'sending' : 'submit')}
      </button>
      <p className="text-sm text-muted-foreground">{t('note')}</p>
    </form>
  )
}
