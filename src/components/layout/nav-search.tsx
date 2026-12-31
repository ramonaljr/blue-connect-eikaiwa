'use client'

import { useEffect, useState } from 'react'
import { useTranslations } from 'next-intl'
import { Search } from 'lucide-react'
import { useRouter } from '@/i18n/navigation'
import { Button } from '@/components/ui/button'
import { Command, CommandDialog, CommandEmpty, CommandInput, CommandItem, CommandList } from '@/components/ui/command'
import { navItems, type NavArea } from './nav-data'

export function NavSearch({ area }: { area: NavArea }) {
  const t = useTranslations('nav')
  const router = useRouter()
  const [open, setOpen] = useState(false)

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key.toLowerCase() === 'k' && (event.metaKey || event.ctrlKey)) {
        event.preventDefault()
        setOpen((value) => !value)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  return (
    <>
      <Button variant="ghost" size="icon-lg" className="lg:hidden" aria-label={t('search')} onClick={() => setOpen(true)}>
        <Search className="size-5" />
      </Button>
      <Button variant="outline" size="lg" className="hidden w-56 justify-start gap-2 font-normal text-muted-foreground lg:flex" onClick={() => setOpen(true)}>
        <Search aria-hidden="true" />
        {t('search')}
        <kbd className="ml-auto font-sans text-sm">⌘K</kbd>
      </Button>
      <CommandDialog open={open} onOpenChange={setOpen} title={t('search')} description={t('searchHint')}>
        <Command>
          <CommandInput placeholder={t('searchHint')} />
          <CommandList>
            <CommandEmpty>{t('searchEmpty')}</CommandEmpty>
            {navItems(area).map(({ href, icon: Icon, label }) => (
              <CommandItem
                key={href}
                value={`${t(label)} ${href}`}
                className="h-11 gap-3 px-3 text-base"
                onSelect={() => {
                  setOpen(false)
                  router.push(href)
                }}
              >
                <Icon className="size-5" aria-hidden="true" />
                {t(label)}
              </CommandItem>
            ))}
          </CommandList>
        </Command>
      </CommandDialog>
    </>
  )
}
