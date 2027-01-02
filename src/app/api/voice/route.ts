import type { NextRequest } from 'next/server'
import { getDeadline, upgradeWebSocket, waitUntil } from '@vercel/functions'
import { authenticateVoice } from '@/lib/voice/auth'
import { handleVoiceConnection } from '@/lib/voice/connection'
import { MAX_MESSAGE_BYTES } from '@/lib/voice/protocol'

// The most the Hobby plan allows. Sessions outlast it by reconnecting.
export const maxDuration = 300

// Real-time voice over WebSocket. Upgrades need the Vercel runtime, so run
// `vercel dev` locally: `next dev` alone cannot serve this route.
export async function GET(request: NextRequest) {
  // Before the upgrade: a message that arrives with no listener is lost.
  const auth = await authenticateVoice(request.nextUrl.searchParams.get('token'))
  const deadline = getDeadline()

  return upgradeWebSocket(
    (ws) => {
      if (!auth.ok) {
        ws.close(auth.code, auth.reason)
        return
      }
      waitUntil(handleVoiceConnection(ws, { userId: auth.userId, deadline }))
    },
    { maxPayload: MAX_MESSAGE_BYTES }
  )
}
