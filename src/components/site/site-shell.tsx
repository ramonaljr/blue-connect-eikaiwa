import { Geist } from 'next/font/google'
import { useTranslations } from 'next-intl'
import '@/app/site.css'
import { cn } from '@/lib/utils'
import { SiteMotion } from './motion'

const geist = Geist({ subsets: ['latin'], variable: '--font-geist', display: 'swap' })

// Turns on the public site's colours, type and motion for everything inside it.
export function SiteShell({ children, className }: { children: React.ReactNode; className?: string }) {
  const t = useTranslations('nav')
  return (
    <div className={cn('site min-h-dvh', geist.variable, className)}>
      <noscript>
        {/* Entrances start hidden and are revealed by script. Without it, show everything. */}
        <style>{'.site [style*="opacity:0"],.site [style*="scale(0)"],.site-rising>div{opacity:1!important;transform:none!important}'}</style>
      </noscript>
      <a href="#main" className="fixed top-2 left-2 z-60 -translate-y-20 rounded-full bg-ink px-5 py-3 font-bold text-white focus:translate-y-0">
        {t('skip')}
      </a>
      <SiteMotion>{children}</SiteMotion>
    </div>
  )
}
