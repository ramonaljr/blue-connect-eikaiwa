import { act, renderHook, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { ServerMessage } from '@/lib/voice/protocol'

vi.mock('@/lib/supabase/client', () => ({
  createClient: () => ({
    auth: {
      getSession: async () => ({ data: { session: { access_token: 'a+b' } }, error: null }),
    },
  }),
}))

import { useVoiceSession } from '@/hooks/use-voice-session'

class FakeWebSocket {
  static all: FakeWebSocket[] = []
  onopen?: () => void
  onmessage?: (event: { data: unknown }) => void
  onclose?: (event: { code: number }) => void
  sent: unknown[] = []
  constructor(public url: string) {
    FakeWebSocket.all.push(this)
  }
  send(data: unknown) {
    this.sent.push(typeof data === 'string' ? JSON.parse(data) : data)
  }
  close() {}
  receive(message: ServerMessage) {
    act(() => this.onmessage?.({ data: JSON.stringify(message) }))
  }
}

/** Delivers one blob on stop, as MediaRecorder does without a timeslice. */
class FakeMediaRecorder {
  static started: unknown[][] = []
  state = 'inactive'
  ondataavailable?: (event: { data: Blob }) => void
  start(...args: unknown[]) {
    FakeMediaRecorder.started.push(args)
    this.state = 'recording'
  }
  stop() {
    this.state = 'inactive'
    const data = new Blob(['whole recording'])
    data.arrayBuffer = async () => new TextEncoder().encode('whole recording').buffer
    setTimeout(() => this.ondataavailable?.({ data }))
  }
}

const PARAMS = { mode: 'voice_chat' as const, level: 'B1', name: 'Hana' }

async function connected() {
  const { result } = renderHook(() => useVoiceSession())
  act(() => result.current.connect(PARAMS))
  await waitFor(() => expect(FakeWebSocket.all).toHaveLength(1))
  const ws = FakeWebSocket.all[0]
  ws.onopen?.()
  ws.receive({ type: 'ready', sessionId: 's1', slowMode: false })
  return { result, ws }
}

describe('useVoiceSession', () => {
  beforeEach(() => {
    FakeWebSocket.all = []
    FakeMediaRecorder.started = []
    vi.stubGlobal('WebSocket', FakeWebSocket)
    vi.stubGlobal('MediaRecorder', FakeMediaRecorder)
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: { getUserMedia: async () => ({ getTracks: () => [] }) },
    })
  })
  afterEach(() => vi.unstubAllGlobals())

  it('connects to the route of its own site', async () => {
    const { result, ws } = await connected()
    expect(ws.url).toBe('ws://localhost:3000/api/voice?token=a%2Bb')
    expect(ws.sent).toEqual([{ type: 'start', ...PARAMS }])
    expect(result.current.status).toBe('connected')
  })

  it('sends a recording as one message, after recording stops', async () => {
    const { result, ws } = await connected()
    await act(() => result.current.startRecording())
    expect(result.current.isRecording).toBe(true)
    act(() => result.current.stopRecording())

    await waitFor(() => expect(ws.sent).toHaveLength(2))
    expect(new TextDecoder().decode(ws.sent[1] as ArrayBuffer)).toBe('whole recording')
    expect(FakeMediaRecorder.started).toEqual([[]])
  })

  it('resumes by id and takes over the saved conversation', async () => {
    const { result, ws } = await connected()
    ws.receive({ type: 'transcript', text: 'one' })
    ws.receive({ type: 'response_text', text: 're: one' })
    ws.receive({ type: 'pronunciation', score: 72, phonemes: [], words: [] })
    ws.receive({ type: 'transcript', text: 'lost with the connection' })
    act(() => ws.onclose?.({ code: 4010 }))
    expect(result.current.status).toBe('reconnecting')

    await waitFor(() => expect(FakeWebSocket.all).toHaveLength(2))
    const next = FakeWebSocket.all[1]
    next.onopen?.()
    expect(next.sent[0]).toMatchObject({ type: 'start', sessionId: 's1' })
    next.receive({
      type: 'ready',
      sessionId: 's1',
      slowMode: true,
      messages: [
        { role: 'user', content: 'one' },
        { role: 'assistant', content: 're: one' },
      ],
    })

    expect(result.current.status).toBe('connected')
    expect(result.current.slowMode).toBe(true)
    expect(result.current.transcript).toMatchObject([
      { speaker: 'user', text: 'one', pronunciationScore: 72 },
      { speaker: 'ai', text: 're: one' },
    ])
  })

  it('says why it gave up', async () => {
    const { result, ws } = await connected()
    act(() => ws.onclose?.({ code: 4004 }))
    expect(result.current.status).toBe('failed')
    expect(result.current.notice).toBe('plan_required')
  })
})
