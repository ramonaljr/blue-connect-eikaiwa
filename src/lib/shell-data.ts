import { cookies } from 'next/headers'
import { createClient } from '@/lib/supabase/server'

export async function getShellData(userId: string) {
  const supabase = await createClient()
  const [{ data: notifications }, cookieStore] = await Promise.all([
    supabase
      .from('notifications')
      .select('id, title, body, action_url, created_at')
      .eq('user_id', userId)
      .eq('is_read', false)
      .order('created_at', { ascending: false })
      .limit(20),
    cookies(),
  ])

  return { notifications: notifications ?? [], sidebarCollapsed: cookieStore.get('sidebar')?.value === 'collapsed' }
}
