import { DashboardShell } from '@/components/layout/dashboard-shell'
import { requireTutor } from '@/lib/auth/guard'
import { getShellData } from '@/lib/shell-data'

export default async function TutorLayout({ children }: { children: React.ReactNode }) {
  const user = await requireTutor()

  return (
    <DashboardShell area="tutor" user={user} {...await getShellData(user.id)}>
      {children}
    </DashboardShell>
  )
}
