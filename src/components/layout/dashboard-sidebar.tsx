'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import { Link, usePathname } from '@/i18n/navigation'
import { LogoMark, Logo } from '@/components/brand/logo'
import { Button } from '@/components/ui/button'
import type { SubscriptionTier } from '@/lib/types/database'
import { cn } from '@/lib/utils'
import { isActive, navAreas, type NavArea, type NavItem } from './nav-data'

const planNames = { free: 'Free', pro: 'Pro', premium: 'Premium' }

export function NavLink({ item, compact = false, onNavigate }: { item: NavItem; compact?: boolean; onNavigate?: () => void }) {
  const t = useTranslations('nav')
  const active = isActive(usePathname(), item.href)

  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      title={compact ? t(item.label) : undefined}
      aria-label={compact ? t(item.label) : undefined}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'flex h-10 items-center gap-3 rounded-xl px-3 font-medium text-muted-foreground outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:ring-3 focus-visible:ring-ring/50 aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground max-md:h-12 max-md:text-base',
        compact && 'w-11 justify-center px-0'
      )}
    >
      <item.icon className="size-5 shrink-0" aria-hidden="true" />
      {!compact && t(item.label)}
    </Link>
  )
}

export function DashboardSidebar({ area, tier, defaultCollapsed = false }: { area: NavArea; tier: SubscriptionTier; defaultCollapsed?: boolean }) {
  const t = useTranslations('nav')
  const { top, groups, bottom } = navAreas[area]
  const [collapsed, setCollapsed] = useState(defaultCollapsed)

  function toggle() {
    // A cookie, so the server draws the right width on the next visit.
    document.cookie = `sidebar=${collapsed ? 'open' : 'collapsed'}; path=/; max-age=31536000; samesite=lax`
    setCollapsed(!collapsed)
  }

  const Icon = collapsed ? PanelLeftOpen : PanelLeftClose
  const toggleButton = (
    <Button variant="ghost" size="icon" onClick={toggle} aria-expanded={!collapsed} aria-label={t(collapsed ? 'expand' : 'collapse')}>
      <Icon className="size-5 text-muted-foreground" />
    </Button>
  )

  return (
    <aside className={cn('hidden shrink-0 flex-col border-r border-border bg-sidebar text-[0.9375rem] md:flex', collapsed ? 'w-[4.75rem] items-center' : 'w-60')}>
      <div className={cn('flex h-16 items-center', collapsed ? 'justify-center' : 'w-full justify-between pr-2 pl-5')}>
        <Link href={top[0].href} aria-label="Blue Connect" className="rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
          {collapsed ? <LogoMark className="h-6" /> : <Logo markClassName="h-6" />}
        </Link>
        {!collapsed && toggleButton}
      </div>

      <nav aria-label={t('dashboardNav')} className="flex w-full flex-1 flex-col gap-5 overflow-y-auto px-3 py-3">
        <div className={cn('flex flex-col gap-0.5', collapsed && 'items-center')}>
          {top.map((item) => (
            <NavLink key={item.href} item={item} compact={collapsed} />
          ))}
        </div>
        {groups.map((group) => (
          <div key={group.label} role="group" aria-label={t(`sidebarGroups.${group.label}`)}>
            {!collapsed && <p className="mb-1 px-3 text-sm text-muted-foreground">{t(`sidebarGroups.${group.label}`)}</p>}
            <div className={cn('flex flex-col gap-0.5', collapsed && 'items-center border-t border-border pt-4')}>
              {group.items.map((item) => (
                <NavLink key={item.href} item={item} compact={collapsed} />
              ))}
            </div>
          </div>
        ))}
      </nav>

      <div className={cn('w-full border-t border-border p-3', collapsed && 'flex flex-col items-center gap-1')}>
        <NavLink item={bottom} compact={collapsed} />
        {collapsed && toggleButton}
        {!collapsed && area === 'learner' && (
          <div className="mt-1 flex items-center justify-between px-3 py-1 text-sm">
            <span className="text-muted-foreground">
              {t('plan')} <span className="ml-1 font-semibold text-foreground">{planNames[tier]}</span>
            </span>
            {tier !== 'premium' && (
              <Link href="/dashboard/settings" className="rounded py-1.5 font-semibold text-primary underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50">
                {t('upgrade')}
              </Link>
            )}
          </div>
        )}
      </div>
    </aside>
  )
}
