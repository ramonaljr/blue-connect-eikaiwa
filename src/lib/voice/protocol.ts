// Message protocol shared by the browser client and the /api/voice route.
// No server imports here: this file is bundled for the browser.

export const VOICE_PATH = '/api/voice'

export type VoiceMode = 'voice_chat' | 'voice_immersive' | 'pronunciation_practice'

/**
 * Recordings stop by themselves after this long. Even if the browser ignores
 * the requested bitrate and records Opus at its usual 128 kbps, that is about
 * 960 KB, so a recording always fits in MAX_MESSAGE_BYTES.
 */
export const MAX_RECORDING_MS = 60_000
/** upgradeWebSocket() defaults to 256 KiB, which 128 kbps Opus fills in 16s. */
export const MAX_MESSAGE_BYTES = 1024 * 1024

export const CLOSE_CODES = {
  done: 1000,
  serverError: 1011,
  missingToken: 4001,
  invalidToken: 4003,
  planRequired: 4004,
  /** The function is about to hit its time limit: reconnect and resume now. */
  handover: 4010,
} as const

export interface VoiceSessionParams {
  mode: VoiceMode
  scenario?: string
  scenarioKey?: string
  level: string
  name: string
  personality?: string
  correctionLevel?: string
}

export type ClientMessage =
  // `sessionId` resumes a session after a reconnect.
  | ({ type: 'start'; sessionId?: string } & VoiceSessionParams)
  | { type: 'slow_toggle' }
  | { type: 'stop' }

export interface HistoryMessage {
  role: 'user' | 'assistant'
  content: string
}

export interface PronunciationDetail {
  score: number
  phonemes: Array<{ phoneme: string; score: number; offset: number }>
  words: Array<{ word: string; score: number }>
}

export interface SessionSummary {
  duration_seconds: number
  pronunciation_score: number | null
  corrections: Array<{ original: string; corrected: string; type: string }>
  message_count: number
  mode: VoiceMode
  scenario: string | null
}

export type ServerErrorCode =
  /** The recording was not answered; the learner should say it again. */
  | 'turn_failed'
  /** The text reply was sent but its audio could not be made. */
  | 'speech_failed'
  | 'bad_message'

/** AI speech is sent as binary; everything else is one of these as JSON. */
export type ServerMessage =
  // `messages` is present only when a stored session was resumed.
  | { type: 'ready'; sessionId: string; slowMode: boolean; messages?: HistoryMessage[] }
  | { type: 'transcript'; text: string }
  | { type: 'no_speech' }
  | { type: 'response_text'; text: string }
  | ({ type: 'pronunciation' } & PronunciationDetail)
  | { type: 'slow_mode'; enabled: boolean }
  | { type: 'session_end'; summary: SessionSummary }
  | { type: 'error'; code: ServerErrorCode; message: string }
