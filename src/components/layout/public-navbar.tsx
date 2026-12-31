'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { Menu } from 'lucide-react'
import { Link, usePathname } from '@/i18n/navigation'
import { Logo } from '@/components/brand/logo'
import { Button, buttonVariants } from '@/components/ui/button'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { LanguageToggle } from './language-toggle'
import { ThemeToggle } from './theme-toggle'
import { cn } from '@/lib/utils'

const navLinks = [
  { href: '/courses', key: 'courses' },
  { href: '/tutors', key: 'tutors' },
  { href: '/pricing', key: 'pricing' },
] as const

export function PublicNavbar() {
  const t = useTranslations('nav')
  const tc = useTranslations('common')
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-2 px-5">
        <Link href="/" aria-label={tc('appName')} className="mr-6 rounded-md py-2">
          <Logo />
        </Link>
        <nav aria-label={tc('mainNavigation')} className="hidden items-center md:flex">
          {navLinks.map(({ href, key }) => (
            <Link
              key={key}
              href={href}
              aria-current={pathname === href ? 'page' : undefined}
              className="flex h-11 items-center rounded-lg px-3 text-[0.9375rem] font-medium text-muted-foreground transition-colors hover:text-foreground aria-[current=page]:text-primary"
            >
              {t(key)}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center">
          <span className="hidden sm:contents">
            <ThemeToggle />
          </span>
          <LanguageToggle />
          <Link href="/login" className={cn(buttonVariants({ variant: 'ghost', size: 'lg' }), 'hidden md:inline-flex')}>
            {tc('login')}
          </Link>
          <Link href="/signup" className={cn(buttonVariants({ size: 'lg' }), 'ml-2 hidden rounded-full px-5 md:inline-flex')}>
            {tc('startFree')}
          </Link>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              render={
                <Button variant="ghost" size="icon-lg" className="md:hidden" aria-label={tc('openMenu')}>
                  <Menu className="size-5" />
                </Button>
              }
            />
            <SheetContent side="right" className="w-[min(22rem,88vw)] gap-0 p-0">
              <SheetHeader className="p-5">
                <SheetTitle>
                  <Logo />
                </SheetTitle>
              </SheetHeader>
              <nav aria-label={tc('mainNavigation')} className="flex flex-col px-3">
                {navLinks.map(({ href, key }) => (
                  <Link
                    key={key}
                    href={href}
                    onClick={() => setOpen(false)}
                    aria-current={pathname === href ? 'page' : undefined}
                    className="flex h-14 items-center rounded-xl px-3 text-lg font-semibold aria-[current=page]:bg-accent"
                  >
                    {t(key)}
                  </Link>
                ))}
              </nav>
              <div className="mt-auto flex flex-col gap-2 p-5">
                <div className="mb-1 sm:hidden">
                  <ThemeToggle />
                </div>
                <Link href="/login" onClick={() => setOpen(false)} className={buttonVariants({ variant: 'outline', size: 'xl' })}>
                  {tc('login')}
                </Link>
                <Link href="/signup" onClick={() => setOpen(false)} className={buttonVariants({ size: 'xl' })}>
                  {tc('startFree')}
                </Link>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}
