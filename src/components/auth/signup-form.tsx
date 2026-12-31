'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'
import { Button } from '@/components/ui/button'
import { buttonVariants } from '@/components/ui/button-variants'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { authErrorKey } from '@/components/auth/auth-error'
import { GoogleButton } from '@/components/auth/google-button'
import { signUp, signInWithGoogle } from '@/lib/actions/auth'

export function SignupForm() {
  const t = useTranslations('auth')
  const tc = useTranslations('common')
  const tp = useTranslations('pricing')
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(formData: FormData) {
    setLoading(true)
    setError(null)
    const result = await signUp(formData)
    if (result?.error) setError(result.error)
    else setSuccess(true)
    setLoading(false)
  }

  async function handleGoogleSignIn() {
    setLoading(true)
    setError(null)
    const result = await signInWithGoogle()
    if (result?.error) {
      setError(result.error)
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div role="status">
        <h1 className="text-3xl font-bold tracking-tight">{t('checkEmailTitle')}</h1>
        <p className="mt-3 text-lg leading-relaxed text-muted-foreground">{t('checkEmail')}</p>
        <Link href="/login" className={buttonVariants({ variant: 'outline', size: 'xl', className: 'mt-8 w-full' })}>{tc('login')}</Link>
      </div>
    )
  }

  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight">{t('signupTitle')}</h1>
      <p className="mt-2 text-muted-foreground">{tp('trustLine')}</p>

      <form action={handleSubmit} className="mt-8 flex flex-col gap-5">
        {error && (
          <p role="alert" className="rounded-xl bg-destructive/10 px-4 py-3 text-destructive">{t(authErrorKey(error))}</p>
        )}
        <div className="flex flex-col gap-2">
          <Label htmlFor="fullName">{t('fullName')}</Label>
          <Input id="fullName" name="fullName" autoComplete="name" placeholder={t('namePlaceholder')} required className="h-12 px-4 md:text-base" />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="email">{t('email')}</Label>
          <Input id="email" name="email" type="email" autoComplete="email" required className="h-12 px-4 md:text-base" />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="password">{t('password')}</Label>
          <Input id="password" name="password" type="password" autoComplete="new-password" minLength={8} required aria-describedby="password-hint" className="h-12 px-4 md:text-base" />
          <p id="password-hint" className="text-sm text-muted-foreground">{t('passwordHint')}</p>
        </div>
        <Button type="submit" size="xl" className="w-full" disabled={loading}>
          {loading ? t('submitting') : tc('signup')}
        </Button>
      </form>

      <p className="my-5 text-center text-sm text-muted-foreground">{tc('or')}</p>
      <GoogleButton onClick={handleGoogleSignIn} disabled={loading}>{t('continueWithGoogle')}</GoogleButton>

      <p className="mt-8 text-center text-muted-foreground">
        {t('hasAccount')}{' '}
        <Link href="/login" className="inline-block py-2 font-semibold text-primary underline-offset-4 hover:underline">{tc('login')}</Link>
      </p>
    </>
  )
}
