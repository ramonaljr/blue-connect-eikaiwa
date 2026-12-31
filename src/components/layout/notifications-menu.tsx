'use client'

import { useTransition } from 'react'
import { useFormatter, useNow, useTranslations } from 'next-intl'
import { Bell } from 'lucide-react'
import { toast } from 'sonner'
import { Link } from '@/i18n/navigation'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { markNotificationsRead } from '@/lib/actions/notifications'

export interface NotificationItem {
  id: string
  title: string
  body: string | null
  action_url: string | null
  created_at: string
}

export function NotificationsMenu({ notifications }: { notifications: NotificationItem[] }) {
  const t = useTranslations('notifications')
  const format = useFormatter()
  const now = useNow()
  const [pending, startTransition] = useTransition()
  const count = notifications.length

  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button variant="ghost" size="icon-lg" className="relative" aria-label={count ? t('unread', { count }) : t('open')}>
            <Bell className="size-5" />
            {count > 0 && <span className="absolute top-2.5 right-2.5 size-2.5 rounded-full border-2 border-background bg-primary" />}
          </Button>
        }
      />
      <PopoverContent align="end" className="w-[min(22rem,calc(100vw-2rem))] gap-0 rounded-2xl p-2">
        <p className="px-3 py-2 text-base font-semibold">{t('title')}</p>
        {count === 0 ? (
          <p className="px-3 pt-1 pb-4 text-muted-foreground">{t('empty')}</p>
        ) : (
          <>
            <ul className="max-h-80 overflow-y-auto">
              {notifications.map((item) => {
                const content = (
                  <>
                    <span className="block font-semibold">{item.title}</span>
                    {item.body && <span className="mt-0.5 line-clamp-2 block">{item.body}</span>}
                    <span className="mt-1 block text-muted-foreground">{format.relativeTime(new Date(item.created_at), now)}</span>
                  </>
                )
                return (
                  <li key={item.id}>
                    {item.action_url?.startsWith('/') ? (
                      <Link href={item.action_url} className="block rounded-xl px-3 py-2.5 hover:bg-accent">{content}</Link>
                    ) : (
                      <div className="px-3 py-2.5">{content}</div>
                    )}
                  </li>
                )
              })}
            </ul>
            <Button
              variant="ghost"
              size="lg"
              className="mt-1 w-full"
              disabled={pending}
              onClick={() =>
                startTransition(async () => {
                  const result = await markNotificationsRead(notifications.map((item) => item.id))
                  if ('error' in result) toast.error(t('failed'))
                })
              }
            >
              {t('markRead')}
            </Button>
          </>
        )}
      </PopoverContent>
    </Popover>
  )
}
