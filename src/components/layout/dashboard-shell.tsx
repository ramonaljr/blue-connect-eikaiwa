import { useTranslations } from 'next-intl'
import type { User } from '@/lib/types/database'
import { DashboardHeader } from './dashboard-header'
import { DashboardSidebar } from './dashboard-sidebar'
import { MobileNav } from './mobile-nav'
import type { NavArea } from './nav-data'
import type { NotificationItem } from './notifications-menu'

interface DashboardShellProps {
  area?: NavArea
  user: Pick<User, 'display_name' | 'email' | 'avatar_url' | 'subscription_tier'>
  notifications: NotificationItem[]
  sidebarCollapsed: boolean
  children: React.ReactNode
}

export function DashboardShell({ area = 'learner', user, notifications, sidebarCollapsed, children }: DashboardShellProps) {
  const t = useTranslations('nav')

  return (
    <div className="flex h-dvh">
      <a href="#main" className="sr-only z-50 rounded-full bg-primary px-5 py-3 font-semibold text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
        {t('skip')}
      </a>
      <DashboardSidebar area={area} tier={user.subscription_tier} defaultCollapsed={sidebarCollapsed} />
      <div className="flex min-w-0 flex-1 flex-col">
        <DashboardHeader area={area} user={{ display_name: user.display_name, email: user.email, avatar_url: user.avatar_url }} notifications={notifications} />
        <main id="main" tabIndex={-1} className="flex-1 overflow-y-auto p-4 outline-none sm:p-6 lg:p-8">
          {children}
        </main>
        <MobileNav area={area} />
      </div>
    </div>
  )
}
