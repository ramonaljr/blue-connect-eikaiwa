'use server'

import { revalidatePath } from 'next/cache'
import {
  DELETION_GRACE_DAYS,
  findDeletionBlocker,
  stopRenewals,
  type DeletionBlocker,
} from '@/lib/account-deletion'
import { captureException } from '@/lib/observability'
import { createClient } from '@/lib/supabase/server'
import { createServiceClient } from '@/lib/supabase/service'

type RequestResult =
  | { scheduledFor: string; error?: undefined }
  | { error: DeletionBlocker | 'unauthenticated' | 'failed' }

async function currentUserId(): Promise<string | null> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  return user?.id ?? null
}

export async function requestAccountDeletion(): Promise<RequestResult> {
  const userId = await currentUserId()
  if (!userId) return { error: 'unauthenticated' }

  try {
    const svc = createServiceClient()
    const now = new Date()

    const { data: existing, error: readError } = await svc
      .from('account_deletion_requests')
      .select('scheduled_for')
      .eq('user_id', userId)
      .maybeSingle()
    if (readError) throw new Error(readError.message)
    if (existing) return { scheduledFor: existing.scheduled_for }

    const blocker = await findDeletionBlocker(svc, userId, now)
    if (blocker) return { error: blocker }

    const { data: profile, error: profileError } = await svc
      .from('users')
      .select('stripe_customer_id')
      .eq('id', userId)
      .maybeSingle()
    if (profileError) throw new Error(profileError.message)
    if (profile?.stripe_customer_id) await stopRenewals(profile.stripe_customer_id)

    const scheduledFor = new Date(
      now.getTime() + DELETION_GRACE_DAYS * 24 * 60 * 60 * 1000
    ).toISOString()
    // A double click must not move the date.
    const { error: insertError } = await svc
      .from('account_deletion_requests')
      .upsert(
        { user_id: userId, scheduled_for: scheduledFor },
        { onConflict: 'user_id', ignoreDuplicates: true }
      )
    if (insertError) throw new Error(insertError.message)

    // Best effort: the settings page shows the date even without this.
    await svc.from('notifications').insert({
      user_id: userId,
      type: 'system',
      title: 'アカウント削除リクエスト',
      body: 'アカウントは30日後に削除される予定です。キャンセルするには設定ページをご確認ください。',
    })

    revalidatePath('/dashboard/settings')
    return { scheduledFor }
  } catch (err) {
    captureException(err, { scope: 'requestAccountDeletion', userId })
    return { error: 'failed' }
  }
}

export async function cancelAccountDeletion(): Promise<
  { success: true; error?: undefined } | { error: 'unauthenticated' | 'too_late' | 'failed' }
> {
  const userId = await currentUserId()
  if (!userId) return { error: 'unauthenticated' }

  try {
    // Only requests that are not due yet: the daily job may already be deleting
    // the others.
    const { data, error } = await createServiceClient()
      .from('account_deletion_requests')
      .delete()
      .eq('user_id', userId)
      .gt('scheduled_for', new Date().toISOString())
      .select('user_id')
    if (error) throw new Error(error.message)
    if (data.length === 0) return { error: 'too_late' }

    revalidatePath('/dashboard/settings')
    return { success: true }
  } catch (err) {
    captureException(err, { scope: 'cancelAccountDeletion', userId })
    return { error: 'failed' }
  }
}
