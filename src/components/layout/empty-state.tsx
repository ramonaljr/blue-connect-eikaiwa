import { Link } from '@/i18n/navigation'
import { buttonVariants } from '@/components/ui/button-variants'

interface EmptyStateProps {
  title: string
  body?: string
  action?: { href: string; label: string }
}

export function EmptyState({ title, body, action }: EmptyStateProps) {
  return (
    <div className="rounded-[2rem] bg-secondary px-6 py-10 md:px-10 md:py-14">
      <p className="text-xl font-bold md:text-2xl">{title}</p>
      {body && <p className="mt-2 max-w-prose text-base text-muted-foreground">{body}</p>}
      {action && (
        <Link href={action.href} className={buttonVariants({ size: 'xl', className: 'mt-6' })}>
          {action.label}
        </Link>
      )}
    </div>
  )
}
