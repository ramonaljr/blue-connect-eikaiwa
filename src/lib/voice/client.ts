import {
  CLOSE_CODES,
  MAX_MESSAGE_BYTES,
  VOICE_PATH,
  type ClientMessage,
  type ServerMessage,
  type VoiceSessionParams,
} from './protocol'

/** Reasons the connection was given up; retrying by itself would not help. */
export type VoiceFailure = 'connection_lost' | 'unauthorized' | 'plan_required'

interface VoiceClientOptions {
  params: VoiceSessionParams
  /**
   * Called for every connection, since the token may have expired meanwhile.
   * Null means signed out; throwing means it could not be checked right now.
   */
  getToken: () => Promise<string | null>
  onMessage: (message: ServerMessage) => void
  onAudio: (audio: ArrayBuffer) => void
  onReconnecting: () => void
  onFailure: (reason: VoiceFailure) => void
}

const MAX_RETRIES = 6
const BASE_DELAY_MS = 500

function voiceUrl(token: string): string {
  const url = new URL(VOICE_PATH, window.location.href)
  url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:'
  url.searchParams.set('token', token)
  return url.toString()
}

/**
 * One voice session over as many connections as it takes. The server closes
 * every connection at the function time limit, so reconnecting is routine: the
 * session is resumed by id, and recordings that were not answered are sent
 * again.
 */
export class VoiceClient {
  private ws: WebSocket | null = null
  private ready = false
  private over = false
  private stopRequested = false
  private sessionId: string | undefined
  private retries = 0
  private retryTimer: ReturnType<typeof setTimeout> | undefined
  /** Sent recordings with no answer yet, oldest first. */
  private unanswered: ArrayBuffer[] = []
  /** Recordings made while there was no connection. */
  private waiting: ArrayBuffer[] = []
  private answeredTurns = 0

  constructor(private readonly options: VoiceClientOptions) {}

  async connect(): Promise<void> {
    let token: string | null
    try {
      token = await this.options.getToken()
    } catch {
      if (!this.over) this.retry()
      return
    }
    if (this.over) return
    if (!token) return this.giveUp('unauthorized')

    const ws = new WebSocket(voiceUrl(token))
    ws.binaryType = 'arraybuffer'
    this.ws = ws
    ws.onopen = () => {
      this.send({ type: 'start', ...this.options.params, sessionId: this.sessionId })
    }
    ws.onmessage = (event) => {
      if (this.ws !== ws || this.over) return
      if (typeof event.data !== 'string') return this.options.onAudio(event.data)
      this.receive(JSON.parse(event.data))
    }
    // An error is always followed by a close, which is handled there.
    ws.onclose = (event) => {
      if (this.ws === ws && !this.over) this.closed(event.code)
    }
  }

  sendAudio(audio: ArrayBuffer): void {
    if (this.over || this.stopRequested) return
    if (audio.byteLength > MAX_MESSAGE_BYTES) {
      // The server would close the connection over it.
      this.options.onMessage({ type: 'error', code: 'turn_failed', message: 'Too long' })
      return
    }
    if (!this.ready) {
      this.waiting.push(audio)
      return
    }
    this.unanswered.push(audio)
    this.ws?.send(audio)
  }

  toggleSlowMode(): void {
    if (this.ready) this.send({ type: 'slow_toggle' })
  }

  /** Ends the session. The summary arrives as a `session_end` message. */
  stop(): void {
    if (this.over || this.stopRequested) return
    this.stopRequested = true
    if (this.ready) this.send({ type: 'stop' })
  }

  /** Drops the connection without ending the session. */
  close(): void {
    this.over = true
    clearTimeout(this.retryTimer)
    this.ws?.close()
  }

  private send(message: ClientMessage): void {
    this.ws?.send(JSON.stringify(message))
  }

  private receive(message: ServerMessage): void {
    switch (message.type) {
      case 'ready':
        this.options.onMessage(message)
        this.resume(message)
        return
      case 'response_text':
        this.answered(true)
        break
      case 'pronunciation':
        // In the conversation modes the score follows an already answered turn.
        if (this.options.params.mode === 'pronunciation_practice') this.answered(true)
        break
      case 'no_speech':
        this.answered(false)
        break
      case 'error':
        if (message.code === 'turn_failed') this.answered(false)
        break
      case 'session_end':
        this.close()
        break
    }
    this.retries = 0
    this.options.onMessage(message)
  }

  private answered(completed: boolean): void {
    this.unanswered.shift()
    if (completed) this.answeredTurns++
  }

  private resume({ sessionId, messages = [] }: ServerMessage & { type: 'ready' }): void {
    // A turn can be saved without its reply reaching us. Those recordings are
    // already part of the conversation, so they must not be sent again.
    const savedTurns = messages.filter((m) => m.role === 'user').length
    this.unanswered.splice(0, Math.max(0, savedTurns - this.answeredTurns))
    this.answeredTurns = savedTurns

    this.sessionId = sessionId
    this.ready = true

    const recordings = [...this.unanswered, ...this.waiting]
    this.unanswered = []
    this.waiting = []
    for (const recording of recordings) {
      this.unanswered.push(recording)
      this.ws?.send(recording)
    }
    if (this.stopRequested) this.send({ type: 'stop' })
  }

  private closed(code: number): void {
    this.ready = false
    if (code === CLOSE_CODES.planRequired) return this.giveUp('plan_required')
    if (code === CLOSE_CODES.missingToken || code === CLOSE_CODES.invalidToken) {
      return this.giveUp('unauthorized')
    }

    if (code === CLOSE_CODES.handover) {
      this.retries = 0
      this.options.onReconnecting()
      void this.connect()
      return
    }
    this.retry()
  }

  private retry(): void {
    if (this.retries >= MAX_RETRIES) return this.giveUp('connection_lost')
    this.options.onReconnecting()
    const delay = BASE_DELAY_MS * 2 ** this.retries++
    this.retryTimer = setTimeout(() => void this.connect(), delay)
  }

  private giveUp(reason: VoiceFailure): void {
    this.over = true
    this.options.onFailure(reason)
  }
}
