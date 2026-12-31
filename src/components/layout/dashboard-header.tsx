'use client'

import { useTranslations } from 'next-intl'
import { usePathname } from '@/i18n/navigation'
import { LanguageToggle } from './language-toggle'
import { ThemeToggle } from './theme-toggle'
import { AccountMenu } from './account-menu'
import { NavSearch } from './nav-search'
import { NotificationsMenu, type NotificationItem } from './notifications-menu'
import { isActive, navItems, type NavArea } from './nav-data'

interface DashboardHeaderProps {
  area: NavArea
  user: { display_name: string; email: string; avatar_url: string | null }
  notifications: NotificationItem[]
}

export function DashboardHeader({ area, user, notifications }: DashboardHeaderProps) {
  const t = useTranslations('nav')
  const pathname = usePathname()
  const current = navItems(area).find((item) => isActive(pathname, item.href))

  return (
    <header className="flex h-16 shrink-0 items-center justify-between gap-3 border-b border-border bg-background pr-3 pl-5 md:px-6">
      <p className="truncate text-lg font-semibold">{current && t(current.label)}</p>
      <div className="flex items-center md:gap-1">
        <NavSearch area={area} />
        <div className="hidden items-center md:flex">
          <ThemeToggle />
          <LanguageToggle />
        </div>
        <NotificationsMenu notifications={notifications} />
        <AccountMenu name={user.display_name} email={user.email} avatarUrl={user.avatar_url} />
      </div>
    </header>
  )
}
