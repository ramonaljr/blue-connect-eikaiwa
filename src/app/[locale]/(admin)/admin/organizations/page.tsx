import { getLocale, getTranslations } from 'next-intl/server'
import { requireAdmin } from '@/lib/auth/guard'
import { createClient } from '@/lib/supabase/server'

export default async function AdminOrganizationsPage() {
  await requireAdmin()
  const [t, locale, supabase] = await Promise.all([
    getTranslations('adminOrgs'),
    getLocale(),
    createClient(),
  ])

  const { data: organizations } = await supabase
    .from('organizations')
    .select('*, members:organization_members(count)')
    .order('created_at', { ascending: false })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-foreground">{t('title')}</h1>
      </div>

      {!organizations || organizations.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card py-12 text-center text-muted-foreground">
          <p>{t('empty')}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {organizations.map((org) => (
            <div key={org.id} className="rounded-2xl border border-border bg-card p-5">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h3 className="font-medium text-foreground">{org.name}</h3>
                  <p className="text-sm text-muted-foreground tabular-nums">
                    {t('meta', { plan: org.plan, seats: org.max_seats })}
                  </p>
                </div>
                <span className="shrink-0 text-sm text-muted-foreground tabular-nums">
                  {new Date(org.created_at).toLocaleDateString(locale)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
