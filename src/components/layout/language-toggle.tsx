'use client'

import { useLocale, useTranslations } from 'next-intl'
import { usePathname, useRouter } from '@/i18n/navigation'
import { Button } from '@/components/ui/button'

export function LanguageToggle() {
  const locale = useLocale()
  const t = useTranslations('common')
  const router = useRouter()
  const pathname = usePathname()
  const next = locale === 'ja' ? 'en' : 'ja'

  return (
    <Button
      variant="ghost"
      size="lg"
      className="px-3"
      lang={next}
      aria-label={t('switchLanguage')}
      onClick={() => router.replace(pathname, { locale: next })}
    >
      {next === 'en' ? 'EN' : '日本語'}
    </Button>
  )
}
