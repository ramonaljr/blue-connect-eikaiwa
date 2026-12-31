import type { SupabaseClient } from '@supabase/supabase-js'
import { captureException } from '@/lib/observability'
import { getStripe } from '@/lib/stripe/client'

export const DELETION_GRACE_DAYS = 30
// Accounts handled per run; anything left over is picked up by the next run.
const BATCH_SIZE = 100

export type DeletionBlocker = 'upcoming_lessons' | 'unpaid_payouts'

// Every function here needs the service-role client: deletion touches rows that
// users cannot change themselves.

export async function findDeletionBlocker(
  svc: SupabaseClient,
  userId: string,
  now: Date
): Promise<DeletionBlocker | null> {
  const [lessons, payouts] = await Promise.all([
    svc
      .from('lessons')
      .select('id')
      .or(`learner_id.eq.${userId},tutor_id.eq.${userId}`)
      .eq('status', 'scheduled')
      .gt('scheduled_at', now.toISOString())
      .limit(1),
    svc
      .from('tutor_payouts')
      .select('id')
      .eq('tutor_id', userId)
      .in('status', ['pending', 'failed'])
      .limit(1),
  ])
  if (lessons.error) throw new Error(lessons.error.message)
  if (payouts.error) throw new Error(payouts.error.message)

  if (lessons.data.length > 0) return 'upcoming_lessons'
  if (payouts.data.length > 0) return 'unpaid_payouts'
  return null
}

export async function stopRenewals(customerId: string): Promise<void> {
  const stripe = getStripe()
  const { data } = await stripe.subscriptions.list({ customer: customerId })
  for (const subscription of data) {
    await stripe.subscriptions.update(subscription.id, { cancel_at_period_end: true })
  }
}

async function deleteStripeCustomer(customerId: string): Promise<void> {
  try {
    // Also cancels any remaining subscription immediately.
    await getStripe().customers.del(customerId)
  } catch (err) {
    // Already deleted by an earlier run that failed at a later step.
    if ((err as { code?: string }).code !== 'resource_missing') throw err
  }
}

async function deleteAvatars(svc: SupabaseClient, userId: string): Promise<void> {
  const bucket = svc.storage.from('avatars')
  const { data, error } = await bucket.list('avatars', { search: userId })
  if (error) throw new Error(error.message)
  if (!data.length) return

  const { error: removeError } = await bucket.remove(data.map((f) => `avatars/${f.name}`))
  if (removeError) throw new Error(removeError.message)
}

// The auth user goes last: removing it cascades to every table, including the
// deletion request, so a failure in an earlier step leaves the request in place
// for the next run.
async function deleteAccount(svc: SupabaseClient, userId: string): Promise<void> {
  const { data: user, error } = await svc
    .from('users')
    .select('stripe_customer_id')
    .eq('id', userId)
    .maybeSingle()
  if (error) throw new Error(error.message)

  if (user?.stripe_customer_id) await deleteStripeCustomer(user.stripe_customer_id)
  await deleteAvatars(svc, userId)

  const { error: deleteError } = await svc.auth.admin.deleteUser(userId)
  if (deleteError) throw new Error(deleteError.message)
}

export async function deleteDueAccounts(svc: SupabaseClient, now: Date) {
  const { data: due, error } = await svc
    .from('account_deletion_requests')
    .select('user_id')
    .lte('scheduled_for', now.toISOString())
    .order('scheduled_for')
    .limit(BATCH_SIZE)
  if (error) throw new Error(error.message)

  const result = { deleted: 0, postponed: 0, failed: 0 }
  for (const { user_id: userId } of due) {
    try {
      if (await findDeletionBlocker(svc, userId, now)) {
        result.postponed++
        continue
      }
      await deleteAccount(svc, userId)
      result.deleted++
    } catch (err) {
      captureException(err, { scope: 'deleteDueAccounts', userId })
      result.failed++
    }
  }
  return result
}
