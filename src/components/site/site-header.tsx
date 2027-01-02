'use client'

import { useEffect, useState } from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { Menu, X } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import { Link, usePathname, useRouter } from '@/i18n/navigation'
import { cn } from '@/lib/utils'
import { PillLink } from './pill'
import { SiteClock } from './site-clock'
import { SiteLogo } from './site-logo'
import { siteNav } from './site-nav'

function LanguageSwitch({ className }: { className?: string }) {
  const locale = useLocale()
  const t = useTranslations('common')
  const router = useRouter()
  const pathname = usePathname()
  const next = locale === 'ja' ? 'en' : 'ja'
  return (
    <button
      type="button"
      lang={next}
      aria-label={t('switchLanguage')}
      onClick={() => router.replace(pathname, { locale: next })}
      className={cn('flex h-11 min-w-11 shrink-0 items-center justify-center rounded-full px-2 text-sm font-semibold whitespace-nowrap outline-none hover:text-primary focus-visible:ring-3 focus-visible:ring-ring', className)}
    >
      {next === 'en' ? 'EN' : '日本語'}
    </button>
  )
}

export function SiteHeader() {
  const t = useTranslations('site')
  const tc = useTranslations('common')
  const pathname = usePathname()
  const [openPath, setOpenPath] = useState<string | null>(null)
  const open = openPath === pathname
  const setOpen = (next: boolean | ((current: boolean) => boolean)) => {
    setOpenPath((current) => {
      const value = typeof next === 'function' ? next(current === pathname) : next
      return value ? pathname : null
    })
  }
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 12)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!open) return
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpenPath(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const current = (href: string) => (pathname === href || (href !== '/' && pathname.startsWith(`${href}/`)) ? 'page' : undefined)

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color,box-shadow] duration-250 ease-out motion-reduce:transition-none',
        scrolled || open
          ? 'border-border/80 bg-background/95 shadow-[0_4px_20px_rgb(20_24_38/0.06)] backdrop-blur-md'
          : 'border-transparent bg-background'
      )}
    >
      <div className="site-wrap flex h-[70px] items-center gap-4">
        <Link href="/" aria-label={tc('appName')} className="rounded-md py-2 outline-none focus-visible:ring-3 focus-visible:ring-ring">
          <SiteLogo />
        </Link>
        <nav aria-label={tc('mainNavigation')} className="mx-auto hidden items-center gap-1 lg:flex">
          {siteNav.map(({ href, key }) => (
            <Link
              key={key}
              href={href}
              aria-current={current(href)}
              className="flex h-11 items-center rounded-md px-2 text-sm font-semibold whitespace-nowrap outline-none transition-colors hover:text-primary focus-visible:ring-3 focus-visible:ring-ring aria-[current=page]:text-primary"
            >
              {t(`nav.${key}`)}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1 lg:ml-0">
          <SiteClock />
          <LanguageSwitch />
          <Link href="/login" className="hidden h-11 items-center rounded-full px-2 text-sm font-semibold whitespace-nowrap outline-none hover:text-primary focus-visible:ring-3 focus-visible:ring-ring sm:flex">
            {t('common.login')}
          </Link>
          <PillLink href="/signup" className="ml-2 hidden whitespace-nowrap sm:inline-flex">{t('common.start')}</PillLink>
          <button
            type="button"
            aria-expanded={open}
            aria-controls="site-menu"
            onClick={() => setOpen((value) => !value)}
            className="flex h-11 items-center gap-2 rounded-[10px] bg-secondary px-3.5 text-sm font-semibold whitespace-nowrap outline-none focus-visible:ring-3 focus-visible:ring-ring lg:hidden"
          >
            {open ? <X className="size-4.5" aria-hidden="true" /> : <Menu className="size-4.5" aria-hidden="true" />}
            {t(open ? 'common.close' : 'common.menu')}
          </button>
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              aria-hidden="true"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setOpen(false)}
              className="fixed inset-x-0 top-[70px] bottom-0 -z-10 bg-ink/25 backdrop-blur-[2px] lg:hidden"
            />
            <motion.div
              id="site-menu"
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ type: 'spring', duration: 0.38, bounce: 0 }}
              className="absolute inset-x-0 top-full max-h-[calc(100dvh-70px)] overflow-y-auto border-t border-border bg-background pb-8 shadow-[0_16px_36px_rgb(20_24_38/0.12)] lg:hidden"
            >
              <nav aria-label={tc('mainNavigation')} className="site-wrap flex flex-col pt-3">
                {[{ href: '/', key: 'home' } as const, ...siteNav].map(({ href, key }, index) => (
                  <motion.div
                    key={key}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ type: 'spring', duration: 0.35, bounce: 0, delay: index * 0.03 }}
                  >
                    <Link
                      href={href}
                      onClick={() => setOpen(false)}
                      aria-current={current(href)}
                      className="flex min-h-14 items-center border-b border-border text-xl font-bold outline-none focus-visible:ring-3 focus-visible:ring-ring aria-[current=page]:text-primary"
                    >
                      {t(`nav.${key}`)}
                    </Link>
                  </motion.div>
                ))}
                <div className="mt-6 flex flex-wrap items-center gap-3" onClick={() => setOpen(false)}>
                  <PillLink href="/signup">{t('common.start')}</PillLink>
                  <PillLink href="/login" tone="outlineDark">{t('common.login')}</PillLink>
                </div>
              </nav>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </header>
  )
}
