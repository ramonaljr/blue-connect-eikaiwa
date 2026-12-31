import { DashboardShell } from '@/components/layout/dashboard-shell'
import { requireAdmin } from '@/lib/auth/guard'
import { getShellData } from '@/lib/shell-data'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin()

  return (
    <DashboardShell area="admin" user={user} {...await getShellData(user.id)}>
      {children}
    </DashboardShell>
  )
}
