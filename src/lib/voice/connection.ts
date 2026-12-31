import type { WebSocket } from 'ws'
import { awardXP, getXPForActivity } from '@/lib/actions/progress'
import { captureException } from '@/lib/observability'
import { scorePronunciation } from './azure-speech'
import { generateResponse } from './claude'
import { transcribeAudio } from './deepgram'
import { synthesizeSpeech } from './elevenlabs'
import { CLOSE_CODES, type ServerErrorCode, type ServerMessage } from './protocol'
import {
  addMessage,
  createSession,
  generateSessionSummary,
  loadSession,
  saveSession,
  startMessageSchema,
  type VoiceSession,
} from './session'

/** Time left for the current turn to finish before the function is stopped. */
const HANDOVER_LEAD_MS = 30_000

/**
 * Runs one voice connection. Resolves once the socket is closed and the work it
 * started is finished.
 *
 * A session can span several connections, because a Vercel Function closes its
 * sockets at the time limit. A turn is saved before its reply is sent, and is
 * dropped if the socket closed before that. The client relies on this to know
 * which recordings to send again.
 */
export function handleVoiceConnection(
  ws: WebSocket,
  { userId, deadline }: { userId: string; deadline?: Date }
): Promise<void> {
  let session: VoiceSession | null = null
  let stopping = false
  let queue: Promise<void> = Promise.resolve()

  const isOpen = () => ws.readyState === ws.OPEN

  function send(message: ServerMessage) {
    if (isOpen()) ws.send(JSON.stringify(message))
  }

  function fail(err: unknown, code: ServerErrorCode) {
    captureException(err, { scope: 'voice', code, userId, sessionId: session?.sessionId })
    send({ type: 'error', code, message: 'Processing error' })
  }

  // One job at a time, in the order received, so turns cannot overlap.
  function enqueue(job: () => Promise<void> | void) {
    queue = queue.then(job).catch((err) => fail(err, 'turn_failed'))
  }

  // A failed save must not interrupt the conversation: it goes on in memory, and
  // only a reconnect before the next successful save would lose anything.
  async function persist(current: VoiceSession) {
    try {
      await saveSession(current)
    } catch (err) {
      captureException(err, { scope: 'voice.save', userId, sessionId: current.sessionId })
    }
  }

  async function start(message: unknown) {
    const { sessionId, ...params } = startMessageSchema.parse(message)
    let resumed: VoiceSession | null = null
    if (sessionId) {
      try {
        resumed = await loadSession(sessionId, userId)
      } catch (err) {
        // Not the same as "no such session": have the client try again instead of
        // starting over without the conversation.
        captureException(err, { scope: 'voice.resume', userId, sessionId })
        return ws.close(CLOSE_CODES.serverError, 'Could not resume')
      }
    }
    session = resumed ?? createSession(userId, params)
    send({
      type: 'ready',
      sessionId: session.sessionId,
      slowMode: session.slowMode,
      messages: resumed?.messages.map(({ role, content }) => ({ role, content })),
    })
  }

  async function runTurn(audio: Buffer) {
    if (!session || session.endedAt || !isOpen()) return

    const transcript = await transcribeAudio(audio)
    if (!transcript) return send({ type: 'no_speech' })
    send({ type: 'transcript', text: transcript })

    if (session.mode === 'pronunciation_practice') {
      const result = await scorePronunciation(audio, transcript)
      if (!isOpen()) return
      addMessage(session, 'user', transcript)
      session.pronunciationScores.push(result.score)
      await persist(session)
      return send({ type: 'pronunciation', ...result })
    }

    // The score is an extra here: the conversation goes on without it.
    const scoring = scorePronunciation(audio, transcript).catch((err) => {
      captureException(err, { scope: 'voice.pronunciation', userId })
      return null
    })

    const reply = await generateResponse(session, transcript)
    if (!isOpen()) return
    addMessage(session, 'user', transcript)
    addMessage(session, 'assistant', reply)
    await persist(session)
    send({ type: 'response_text', text: reply })

    if (!stopping) {
      try {
        const speech = await synthesizeSpeech(reply, session.slowMode)
        if (isOpen() && !stopping) ws.send(speech)
      } catch (err) {
        fail(err, 'speech_failed')
      }
    }

    const result = await scoring
    if (result && isOpen()) {
      session.pronunciationScores.push(result.score)
      send({ type: 'pronunciation', ...result })
    }
  }

  // Runs even if the learner has already closed the page.
  async function stop() {
    if (!session) return
    session.endedAt ??= Date.now()

    // Ending a session without having said anything earns nothing.
    if (session.messages.length > 0) {
      await persist(session)
      // The session id is the ledger's source_id, so ending the same session
      // again after a reconnect does not award XP twice.
      const source =
        session.mode === 'pronunciation_practice' ? 'pronunciation_drill' : 'ai_voice'
      try {
        await awardXP(userId, await getXPForActivity(source), source, session.sessionId)
      } catch (err) {
        captureException(err, { scope: 'voice.xp', userId, sessionId: session.sessionId })
      }
    }

    send({ type: 'session_end', summary: generateSessionSummary(session) })
    ws.close(CLOSE_CODES.done)
  }

  async function handOver() {
    // Also keeps what changed since the last turn: its score and slow mode.
    if (session && session.messages.length > 0) await persist(session)
    ws.close(CLOSE_CODES.handover, 'Reconnect to continue')
  }

  ws.on('message', (data, isBinary) => {
    if (isBinary) {
      const audio = data as Buffer
      return enqueue(() => runTurn(audio))
    }

    let message: { type?: unknown } | null
    try {
      message = JSON.parse(data.toString())
    } catch (err) {
      return fail(err, 'bad_message')
    }

    switch (message?.type) {
      case 'start':
        return enqueue(() => start(message))
      case 'slow_toggle':
        // Not queued, so that it applies to the reply being prepared.
        if (session) session.slowMode = !session.slowMode
        return send({ type: 'slow_mode', enabled: session?.slowMode ?? false })
      case 'stop':
        stopping = true
        return enqueue(stop)
    }
  })

  // Without a listener, a protocol error (such as an oversized message) would be
  // an uncaught exception. The socket closes by itself afterwards.
  ws.on('error', (err) => captureException(err, { scope: 'voice.socket', userId }))

  const handover =
    deadline &&
    setTimeout(
      () => enqueue(handOver),
      Math.max(0, deadline.getTime() - Date.now() - HANDOVER_LEAD_MS)
    )

  return new Promise((resolve) => {
    ws.once('close', () => {
      clearTimeout(handover)
      resolve(queue)
    })
  })
}
