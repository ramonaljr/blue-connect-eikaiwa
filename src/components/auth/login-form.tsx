'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { authErrorKey } from '@/components/auth/auth-error'
import { GoogleButton } from '@/components/auth/google-button'
import { signIn, signInWithGoogle } from '@/lib/actions/auth'

export function LoginForm() {
  const t = useTranslations('auth')
  const tc = useTranslations('common')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function run(action: () => Promise<{ error: string } | undefined>) {
    setLoading(true)
    setError(null)
    const result = await action()
    if (result?.error) {
      setError(result.error)
      setLoading(false)
    }
  }

  return (
    <>
      <h1 className="type-h2">{t('loginTitle')}</h1>
      <p className="mt-2 text-muted-foreground">{t('loginSubtitle')}</p>

      <form action={(formData) => run(() => signIn(formData))} className="mt-8 flex flex-col gap-5">
        {error && (
          <p role="alert" className="rounded-xl bg-destructive/10 px-4 py-3 text-destructive">{t(authErrorKey(error))}</p>
        )}
        <div className="flex flex-col gap-2">
          <Label htmlFor="email">{t('email')}</Label>
          <Input id="email" name="email" type="email" autoComplete="email" required className="h-12 rounded-[12px] bg-white px-4 md:text-base" />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="password">{t('password')}</Label>
          <Input id="password" name="password" type="password" autoComplete="current-password" required className="h-12 rounded-[12px] bg-white px-4 md:text-base" />
        </div>
        <Button type="submit" size="xl" className="h-13 w-full rounded-full font-bold" disabled={loading}>
          {loading ? t('submitting') : tc('login')}
        </Button>
      </form>

      <p className="my-5 text-center text-sm text-muted-foreground">{tc('or')}</p>
      <GoogleButton onClick={() => run(signInWithGoogle)} disabled={loading}>{t('continueWithGoogle')}</GoogleButton>

      <p className="mt-8 text-center text-muted-foreground">
        {t('noAccount')}{' '}
        <Link href="/signup" className="inline-block py-2 font-semibold text-primary underline-offset-4 hover:underline">{tc('signup')}</Link>
      </p>
    </>
  )
}
