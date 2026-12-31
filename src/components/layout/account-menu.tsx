'use client'

import { useTranslations } from 'next-intl'
import { LogOut, Settings } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { buttonVariants } from '@/components/ui/button-variants'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { signOut } from '@/lib/actions/auth'

export function AccountMenu({ name, email, avatarUrl }: { name: string; email: string; avatarUrl: string | null }) {
  const t = useTranslations('nav')
  const tc = useTranslations('common')

  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button variant="ghost" size="icon-lg" className="rounded-full" aria-label={t('account')}>
            <Avatar className="size-9">
              <AvatarImage src={avatarUrl ?? undefined} alt="" />
              <AvatarFallback className="bg-accent font-semibold text-accent-foreground">{name.charAt(0).toUpperCase()}</AvatarFallback>
            </Avatar>
          </Button>
        }
      />
      <PopoverContent align="end" className="w-64 gap-1 rounded-2xl p-2">
        <div className="px-3 py-2">
          <p className="truncate text-base font-semibold">{name}</p>
          <p className="truncate text-muted-foreground">{email}</p>
        </div>
        <Link href="/dashboard/settings" className={buttonVariants({ variant: 'ghost', size: 'lg', className: 'w-full justify-start' })}>
          <Settings aria-hidden="true" />
          {t('settings')}
        </Link>
        <form action={signOut}>
          <Button type="submit" variant="ghost" size="lg" className="w-full justify-start">
            <LogOut aria-hidden="true" />
            {tc('logout')}
          </Button>
        </form>
      </PopoverContent>
    </Popover>
  )
}
