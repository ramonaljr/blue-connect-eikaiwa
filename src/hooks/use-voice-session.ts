'use client'

import { useState, useRef, useCallback, useEffect } from 'react'
import { AudioRecorder } from '@/lib/audio/recorder'
import { AudioPlayer } from '@/lib/audio/player'
import { createClient } from '@/lib/supabase/client'
import { VoiceClient, type VoiceFailure } from '@/lib/voice/client'
import {
  MAX_RECORDING_MS,
  type HistoryMessage,
  type PronunciationDetail,
  type ServerMessage,
  type SessionSummary,
  type VoiceSessionParams,
} from '@/lib/voice/protocol'

export type { PronunciationDetail, SessionSummary }

export interface TranscriptEntry {
  speaker: 'user' | 'ai'
  text: string
  timestamp: number
  pronunciationScore?: number
}

export type VoiceStatus =
  | 'idle'
  | 'connecting'
  | 'connected'
  | 'reconnecting'
  | 'ended'
  /** Given up; `notice` says why. */
  | 'failed'

/** Something to tell the learner. Keys of `aiVoice.errors` in the messages. */
export type VoiceNotice =
  | VoiceFailure
  | 'turn_failed'
  | 'speech_failed'
  | 'no_speech'
  | 'micPermission'

async function getAccessToken(): Promise<string | null> {
  const { data, error } = await createClient().auth.getSession()
  if (error) throw error
  return data.session?.access_token ?? null
}

/** The server's history wins; entries that match it keep their time and score. */
function mergeHistory(entries: TranscriptEntry[], history: HistoryMessage[]): TranscriptEntry[] {
  return history.map(({ role, content }, i) => {
    const speaker = role === 'user' ? 'user' : 'ai'
    const existing = entries[i]
    return existing?.speaker === speaker && existing.text === content
      ? existing
      : { speaker, text: content, timestamp: Date.now() }
  })
}

function scoreLastUtterance(entries: TranscriptEntry[], score: number): TranscriptEntry[] {
  const index = entries.findLastIndex(
    (e) => e.speaker === 'user' && e.pronunciationScore === undefined
  )
  return entries.map((e, i) => (i === index ? { ...e, pronunciationScore: score } : e))
}

export function useVoiceSession() {
  const [status, setStatus] = useState<VoiceStatus>('idle')
  const [isRecording, setIsRecording] = useState(false)
  const [isAISpeaking, setIsAISpeaking] = useState(false)
  const [transcript, setTranscript] = useState<TranscriptEntry[]>([])
  const [pronunciationScores, setPronunciationScores] = useState<PronunciationDetail[]>([])
  const [sessionSummary, setSessionSummary] = useState<SessionSummary | null>(null)
  const [notice, setNotice] = useState<VoiceNotice | null>(null)
  const [slowMode, setSlowMode] = useState(false)

  const clientRef = useRef<VoiceClient | null>(null)
  const recorderRef = useRef<AudioRecorder | null>(null)
  const recordingTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const playerRef = useRef<AudioPlayer | null>(null)

  useEffect(() => {
    playerRef.current = new AudioPlayer(setIsAISpeaking)
    return () => {
      clearTimeout(recordingTimerRef.current)
      recorderRef.current?.stop()
      playerRef.current?.destroy()
      clientRef.current?.close()
    }
  }, [])

  const stopRecording = useCallback(() => {
    clearTimeout(recordingTimerRef.current)
    recorderRef.current?.stop()
    recorderRef.current = null
    setIsRecording(false)
  }, [])

  const handleMessage = useCallback((message: ServerMessage) => {
    const addEntry = (speaker: TranscriptEntry['speaker'], text: string) =>
      setTranscript((prev) => [...prev, { speaker, text, timestamp: Date.now() }])

    switch (message.type) {
      case 'ready': {
        const history = message.messages ?? []
        setStatus('connected')
        setSlowMode(message.slowMode)
        setTranscript((prev) => mergeHistory(prev, history))
        break
      }
      case 'transcript':
        setNotice(null)
        addEntry('user', message.text)
        break
      case 'response_text':
        addEntry('ai', message.text)
        break
      case 'pronunciation': {
        const { score, phonemes, words } = message
        setPronunciationScores((prev) => [...prev, { score, phonemes, words }])
        setTranscript((prev) => scoreLastUtterance(prev, score))
        break
      }
      case 'no_speech':
        setNotice('no_speech')
        break
      case 'slow_mode':
        setSlowMode(message.enabled)
        break
      case 'session_end':
        setSessionSummary(message.summary)
        setStatus('ended')
        break
      case 'error':
        if (message.code !== 'bad_message') setNotice(message.code)
        break
    }
  }, [])

  const connect = useCallback(
    (params: VoiceSessionParams) => {
      clientRef.current?.close()
      setStatus('connecting')
      setNotice(null)
      setTranscript([])
      setPronunciationScores([])
      setSessionSummary(null)
      setSlowMode(false)

      const client = new VoiceClient({
        params,
        getToken: getAccessToken,
        onMessage: handleMessage,
        onAudio: (audio) => void playerRef.current?.enqueue(audio),
        onReconnecting: () => setStatus('reconnecting'),
        onFailure: (reason) => {
          stopRecording()
          setStatus('failed')
          setNotice(reason)
        },
      })
      clientRef.current = client
      void client.connect()
    },
    [handleMessage, stopRecording]
  )

  const startRecording = useCallback(async () => {
    const client = clientRef.current
    if (!client || recorderRef.current) return

    const recorder = new AudioRecorder()
    recorderRef.current = recorder
    try {
      // Bound to this client, so a late recording cannot reach a later session.
      await recorder.start((recording) => {
        void recording.arrayBuffer().then((audio) => client.sendAudio(audio))
      })
    } catch {
      recorderRef.current = null
      setNotice('micPermission')
      return
    }
    if (recorderRef.current !== recorder) {
      // Stopped while the browser was still asking for the microphone.
      recorder.stop()
      return
    }

    setIsRecording(true)
    recordingTimerRef.current = setTimeout(stopRecording, MAX_RECORDING_MS)
  }, [stopRecording])

  const toggleSlowMode = useCallback(() => clientRef.current?.toggleSlowMode(), [])

  const endSession = useCallback(() => {
    clientRef.current?.stop()
    stopRecording()
    playerRef.current?.stop()
  }, [stopRecording])

  const disconnect = useCallback(() => {
    clientRef.current?.close()
    clientRef.current = null
    stopRecording()
    playerRef.current?.stop()
    setStatus('idle')
    setNotice(null)
  }, [stopRecording])

  return {
    // State
    status,
    isRecording,
    isAISpeaking,
    transcript,
    pronunciationScores,
    sessionSummary,
    notice,
    slowMode,
    // Actions
    connect,
    startRecording,
    stopRecording,
    toggleSlowMode,
    endSession,
    disconnect,
  }
}
