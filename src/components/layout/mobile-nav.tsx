'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { BookOpen, CalendarDays, House, Menu, MessageCircle } from 'lucide-react'
import { Link, usePathname } from '@/i18n/navigation'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { LanguageToggle } from './language-toggle'
import { ThemeToggle } from './theme-toggle'
import { NavLink } from './dashboard-sidebar'
import { isActive, navAreas, type NavArea } from './nav-data'

const learnerTabs = [
  { href: '/dashboard', icon: House, label: 'home', covers: [] },
  { href: '/dashboard/ai-chat', icon: MessageCircle, label: 'practice', covers: ['/dashboard/ai-voice', '/dashboard/phrases'] },
  { href: '/dashboard/courses', icon: BookOpen, label: 'study', covers: ['/dashboard/assessment'] },
  { href: '/dashboard/lessons', icon: CalendarDays, label: 'lessons', covers: ['/dashboard/tutors'] },
] as const

const tab =
  'flex h-16 flex-1 flex-col items-center justify-center gap-1 text-xs font-medium text-muted-foreground outline-none focus-visible:ring-3 focus-visible:ring-inset focus-visible:ring-ring/50 aria-[current]:text-primary'

export function MobileNav({ area }: { area: NavArea }) {
  const t = useTranslations('nav')
  const { top, groups, bottom } = navAreas[area]
  const tabs = area === 'learner' ? learnerTabs : top.map((item) => ({ ...item, covers: [] }))
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  return (
    <nav aria-label={t('dashboardNav')} className="flex shrink-0 border-t border-border bg-sidebar pb-[env(safe-area-inset-bottom)] md:hidden">
      {tabs.map(({ href, icon: Icon, label, covers }) => {
        const current = isActive(pathname, href) || covers.some((path) => isActive(pathname, path))
        return (
          <Link key={href} href={href} aria-current={current ? 'page' : undefined} className={tab}>
            <Icon className="size-6" aria-hidden="true" />
            {t(label)}
          </Link>
        )
      })}
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger className={tab}>
          <Menu className="size-6" aria-hidden="true" />
          {t('more')}
        </SheetTrigger>
        <SheetContent side="right" className="w-[min(20rem,86vw)] gap-0 p-0">
          <SheetHeader className="h-16 justify-center px-5">
            <SheetTitle className="text-lg">{t('more')}</SheetTitle>
          </SheetHeader>
          <div className="flex flex-1 flex-col gap-5 overflow-y-auto px-3 pb-4">
            {top.map((item) => (
              <NavLink key={item.href} item={item} onNavigate={() => setOpen(false)} />
            ))}
            {groups.map((group) => (
              <div key={group.label} role="group" aria-label={t(`sidebarGroups.${group.label}`)}>
                <p className="mb-1 px-3 text-sm text-muted-foreground">{t(`sidebarGroups.${group.label}`)}</p>
                {group.items.map((item) => (
                  <NavLink key={item.href} item={item} onNavigate={() => setOpen(false)} />
                ))}
              </div>
            ))}
            <NavLink item={bottom} onNavigate={() => setOpen(false)} />
          </div>
          <div className="flex items-center gap-1 border-t border-border p-3">
            <ThemeToggle />
            <LanguageToggle />
          </div>
        </SheetContent>
      </Sheet>
    </nav>
  )
}
