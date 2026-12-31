import { z } from 'zod'
import { createServiceClient } from '@/lib/supabase/service'
import type { AIMessage } from '@/lib/types/database'
import type { SessionSummary, VoiceMode } from './protocol'

const clipped = (max: number) => z.string().transform((s) => s.slice(0, max))

const paramsSchema = z.object({
  mode: z.enum(['voice_chat', 'voice_immersive', 'pronunciation_practice']).catch('voice_chat'),
  scenario: clipped(1000).optional().catch(undefined),
  scenarioKey: clipped(100).optional().catch(undefined),
  level: clipped(10).catch('A2'),
  name: clipped(100).catch('Learner'),
  personality: clipped(20).catch('friendly'),
  correctionLevel: clipped(20).catch('moderate'),
})

export const startMessageSchema = paramsSchema.extend({
  sessionId: z.uuid().optional().catch(undefined),
})

// Session state other than the messages, kept in ai_conversations.summary.
const storedStateSchema = paramsSchema.extend({
  startedAt: z.number(),
  endedAt: z.number().nullable(),
  slowMode: z.boolean(),
  pronunciationScores: z.array(z.number()),
})

export type VoiceSession = z.infer<typeof storedStateSchema> & {
  sessionId: string
  userId: string
  messages: AIMessage[]
}

export function createSession(
  userId: string,
  params: z.infer<typeof paramsSchema>
): VoiceSession {
  return {
    ...params,
    userId,
    sessionId: crypto.randomUUID(),
    messages: [],
    startedAt: Date.now(),
    endedAt: null,
    slowMode: false,
    pronunciationScores: [],
  }
}

export function addMessage(session: VoiceSession, role: AIMessage['role'], content: string) {
  session.messages.push({ role, content, timestamp: new Date().toISOString() })
}

function durationSeconds(session: VoiceSession): number {
  return Math.floor(((session.endedAt ?? Date.now()) - session.startedAt) / 1000)
}

function averageScore({ pronunciationScores: scores }: VoiceSession): number | null {
  return scores.length > 0 ? scores.reduce((a, b) => a + b, 0) / scores.length : null
}

export function generateSessionSummary(session: VoiceSession): SessionSummary {
  return {
    duration_seconds: durationSeconds(session),
    pronunciation_score: averageScore(session),
    corrections: [],
    message_count: session.messages.length,
    mode: session.mode,
    scenario: session.scenario ?? null,
  }
}

// The ai_mode enum has no value for pronunciation drills. They are stored as
// voice_chat with this scenario_key; the real mode is in `summary`.
function toRowMode(mode: VoiceMode) {
  return mode === 'pronunciation_practice'
    ? { mode: 'voice_chat', scenario_key: 'pronunciation_practice' }
    : { mode }
}

/**
 * Saves the session so that any function instance can resume it. Uses the
 * service role because a socket outlives the request's auth cookies; the row id
 * is either generated here or was loaded with an ownership check.
 */
export async function saveSession(session: VoiceSession): Promise<void> {
  const { sessionId, userId, messages, ...state } = session
  const { error } = await createServiceClient().from('ai_conversations').upsert({
    id: sessionId,
    user_id: userId,
    scenario: session.scenario ?? null,
    scenario_key: session.scenarioKey ?? null,
    ...toRowMode(session.mode),
    messages,
    duration_seconds: durationSeconds(session),
    pronunciation_score: averageScore(session),
    summary: state,
  })
  if (error) throw new Error(`Failed to save voice session: ${error.message}`)
}

/** Returns null when there is no such voice session for this user. */
export async function loadSession(
  sessionId: string,
  userId: string
): Promise<VoiceSession | null> {
  const { data, error } = await createServiceClient()
    .from('ai_conversations')
    .select('messages, summary')
    .eq('id', sessionId)
    .eq('user_id', userId)
    .maybeSingle()
  if (error) throw new Error(`Failed to load voice session: ${error.message}`)

  const state = storedStateSchema.safeParse(data?.summary)
  if (!data || !state.success) return null
  return { ...state.data, sessionId, userId, messages: data.messages as AIMessage[] }
}
