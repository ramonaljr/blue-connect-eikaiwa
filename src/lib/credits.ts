import { createHash } from 'node:crypto'
import type { SupabaseClient } from '@supabase/supabase-js'
import type { CreditType } from '@/lib/types/database'

const DAY_MS = 24 * 60 * 60 * 1000

// The same reason always gives the same id, so the credits table's primary key
// rejects a second grant for it, whatever causes the repeat.
function grantId(reason: string): string {
  const hex = createHash('sha256').update(reason).digest('hex')
  return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20, 32)].join('-')
}

// Adds credits at most once per `reason`. Needs a service-role client: students
// have no write access to the credits table. Throws if the save fails, because
// supabase-js returns errors instead of throwing and a lost grant is lost money.
export async function grantCredits(
  service: SupabaseClient,
  grant: {
    reason: string
    userId: string
    type: CreditType
    amount: number
    source: 'subscription' | 'purchase'
    validDays: number
    stripePaymentId?: string | null
  }
): Promise<void> {
  const { error } = await service.from('credits').upsert(
    {
      id: grantId(grant.reason),
      user_id: grant.userId,
      type: grant.type,
      amount: grant.amount,
      source: grant.source,
      stripe_payment_id: grant.stripePaymentId ?? null,
      expires_at: new Date(Date.now() + grant.validDays * DAY_MS).toISOString(),
    },
    { onConflict: 'id', ignoreDuplicates: true }
  )
  if (error) throw new Error(`Could not grant credits (${grant.reason}): ${error.message}`)
}
