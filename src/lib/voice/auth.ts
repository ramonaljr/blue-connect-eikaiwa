import { isAuthRetryableFetchError } from '@supabase/supabase-js'
import { createServiceClient } from '@/lib/supabase/service'
import { captureException } from '@/lib/observability'
import { CLOSE_CODES } from './protocol'

export type VoiceAuth =
  | { ok: true; userId: string }
  | { ok: false; code: number; reason: string }

/**
 * Checks the access token from the connection URL. Rejections carry a close
 * code because browsers hide the HTTP status of a failed WebSocket upgrade, and
 * the client must know whether retrying can help.
 */
export async function authenticateVoice(token: string | null): Promise<VoiceAuth> {
  if (!token) {
    return { ok: false, code: CLOSE_CODES.missingToken, reason: 'Missing auth token' }
  }

  try {
    const supabase = createServiceClient()
    const { data, error } = await supabase.auth.getUser(token)
    // Supabase being unreachable says nothing about the token: let it retry.
    if (error && isAuthRetryableFetchError(error)) throw error
    if (error || !data.user) {
      return { ok: false, code: CLOSE_CODES.invalidToken, reason: 'Invalid auth token' }
    }

    // The voice page hides these modes from free users; the route is reachable
    // without the page, so it has to check too.
    const { data: profile, error: profileError } = await supabase
      .from('users')
      .select('subscription_tier')
      .eq('id', data.user.id)
      .single()
    if (profileError) throw profileError
    if (profile.subscription_tier === 'free') {
      return { ok: false, code: CLOSE_CODES.planRequired, reason: 'Paid plan required' }
    }

    return { ok: true, userId: data.user.id }
  } catch (err) {
    captureException(err, { scope: 'voice.auth' })
    return { ok: false, code: CLOSE_CODES.serverError, reason: 'Auth check failed' }
  }
}
