import { DashboardShell } from '@/components/layout/dashboard-shell'
import { requireAuth } from '@/lib/auth/guard'
import { getShellData } from '@/lib/shell-data'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAuth()

  return (
    <DashboardShell user={user} {...await getShellData(user.id)}>
      {children}
    </DashboardShell>
  )
}
