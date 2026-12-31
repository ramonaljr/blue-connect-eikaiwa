import { handleSchedule } from '@vercel/schedules'
import { deleteDueAccounts } from '@/lib/account-deletion'
import { createServiceClient } from '@/lib/supabase/service'

// Runs daily (see vercel.json). The schedule trigger keeps this private: it has
// no public URL and only Vercel's scheduler can call it.
export const POST = handleSchedule(async () => {
  const result = await deleteDueAccounts(createServiceClient(), new Date())
  console.log('delete-accounts', result)
  // Marks the run as failed in Vercel. The accounts are retried the next day.
  if (result.failed > 0) throw new Error(`${result.failed} account deletion(s) failed`)
})
