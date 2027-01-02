// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AuthRetryableFetchError } from '@supabase/supabase-js'
import { WebSocket } from 'ws'
import { VoiceClient, type VoiceFailure } from '@/lib/voice/client'
import { MAX_MESSAGE_BYTES, type ServerMessage, type VoiceMode } from '@/lib/voice/protocol'
import { addUser, createFakeSupabase, openSocket, serveRoute } from './harness'

let supabase: ReturnType<typeof createFakeSupabase>
vi.mock('@/lib/supabase/service', () => ({ createServiceClient: () => supabase.client }))
vi.mock('@/lib/supabase/server', () => ({ createClient: vi.fn() }))

const transcribeAudio = vi.hoisted(() => vi.fn())
const generateResponse = vi.hoisted(() => vi.fn())
const synthesizeSpeech = vi.hoisted(() => vi.fn())
const scorePronunciation = vi.hoisted(() => vi.fn())
vi.mock('@/lib/voice/deepgram', () => ({ transcribeAudio }))
vi.mock('@/lib/voice/claude', () => ({ generateResponse }))
vi.mock('@/lib/voice/elevenlabs', () => ({ synthesizeSpeech }))
vi.mock('@/lib/voice/azure-speech', () => ({ scorePronunciation }))

import { GET } from '@/app/api/voice/route'

/** The history the tutor was given on each call, as plain text. */
let histories: string[][]
let server: Awaited<ReturnType<typeof serveRoute>>

const HANDOVER_LEAD_MS = 30_000
const START = { type: 'start', mode: 'voice_chat', level: 'B1', name: 'Hana' }
const say = (text: string) => Buffer.from(text)
const rows = () => [...supabase.db.conversations.values()]
const contents = (row: Record<string, unknown>) =>
  (row.messages as Array<{ content: string }>).map((m) => m.content)

beforeEach(async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
  supabase = createFakeSupabase()
  addUser(supabase.db, 'hana')
  histories = []

  // A "recording" is its own transcript, and the tutor echoes it.
  transcribeAudio.mockReset().mockImplementation(async (audio: Buffer) => audio.toString())
  generateResponse.mockReset().mockImplementation(async (session, text: string) => {
    histories.push(session.messages.map((m: { content: string }) => m.content))
    return `re: ${text}`
  })
  synthesizeSpeech.mockReset().mockImplementation(async (text: string) => Buffer.from(`mp3 ${text}`))
  scorePronunciation.mockReset().mockResolvedValue({ score: 80, phonemes: [], words: [] })

  server = await serveRoute(GET)
})

afterEach(async () => {
  await server.close()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('voice protocol', () => {
  it('answers a recording with transcript, reply, speech and score', async () => {
    const c = openSocket(server.origin, 'token-hana')
    await c.opened
    c.send(START)
    c.ws.send(say('hello'))
    await vi.waitFor(() => expect(c.received).toHaveLength(5))

    expect(c.types()).toEqual(['ready', 'transcript', 'response_text', 'audio', 'pronunciation'])
    expect(c.received[1]).toMatchObject({ text: 'hello' })
    expect(c.received[2]).toMatchObject({ text: 're: hello' })
    expect(c.received[3].toString()).toBe('mp3 re: hello')
    expect(c.received[4]).toMatchObject({ score: 80 })
  })

  it('ends with a summary, one XP award and a normal close', async () => {
    const c = openSocket(server.origin, 'token-hana')
    await c.opened
    c.send(START)
    c.ws.send(say('hello'))
    c.send({ type: 'stop' })

    expect(await c.closed).toBe(1000)
    expect(c.received.at(-1)).toMatchObject({
      type: 'session_end',
      summary: { mode: 'voice_chat', message_count: 2, pronunciation_score: 80 },
    })
    expect(supabase.db.ledger).toEqual([
      expect.objectContaining({
        user_id: 'hana',
        amount: 50,
        source: 'ai_voice',
        source_id: (c.received[0] as { sessionId: string }).sessionId,
      }),
    ])
    expect(supabase.db.users.get('hana')).toMatchObject({ xp: 50, streak_days: 1 })
  })

  it('awards XP when the page is closed right after ending the session', async () => {
    const c = openSocket(server.origin, 'token-hana')
    await c.opened
    c.send(START)
    c.ws.send(say('hello'))
    await vi.waitFor(() => expect(c.types()).toContain('pronunciation'))
    c.send({ type: 'stop' })
    c.ws.close()

    await c.closed
    await server.settled()
    expect(supabase.db.ledger).toHaveLength(1)
  })

  it('awards nothing for a session in which nothing was said', async () => {
    const c = openSocket(server.origin, 'token-hana')
    await c.opened
    c.send(START)
    c.send({ type: 'stop' })

    expect(await c.closed).toBe(1000)
    expect(c.types()).toEqual(['ready', 'session_end'])
    expect(supabase.db.ledger).toEqual([])
    expect(rows()).toEqual([])
  })

  it('scores pronunciation practice without a tutor reply', async () => {
    const c = openSocket(server.origin, 'token-hana')
    await c.opened
    c.send({ ...START, mode: 'pronunciation_practice' })
    c.ws.send(say('red lorry'))
    c.send({ type: 'stop' })
    await c.closed

    expect(c.types()).toEqual(['ready', 'transcript', 'pronunciation', 'session_end'])
    expect(generateResponse).not.toHaveBeenCalled()
    expect(supabase.db.ledger[0]).toMatchObject({ amount: 30, source: 'pronunciation_drill' })
    // The database enum has no value for this mode.
    expect(rows()[0]).toMatchObject({
      mode: 'voice_chat',
      scenario_key: 'pronunciation_practice',
      summary: { mode: 'pronunciation_practice' },
    })
  })

  it('applies slow mode to the speech', async () => {
    const c = openSocket(server.origin, 'token-hana')
    await c.opened
    c.send(START)
    await vi.waitFor(() => expect(c.types()).toEqual(['ready']))
    c.send({ type: 'slow_toggle' })
    c.ws.send(say('hello'))
    await vi.waitFor(() => expect(c.types()).toContain('audio'))

    expect(c.received[1]).toEqual({ type: 'slow_mode', enabled: true })
    expect(synthesizeSpeech).toHaveBeenCalledWith('re: hello', true)
  })

  it('accepts recordings above the 256 KiB default and refuses oversized ones', async () => {
    transcribeAudio.mockImplementation(async (audio: Buffer) => `${audio.length} bytes`)
    const c = openSocket(server.origin, 'token-hana')
    await c.opened
    c.send(START)
    c.ws.send(Buffer.alloc(960_000)) // 60s at 128 kbps
    await vi.waitFor(() => expect(c.types()).toContain('transcript'))
    expect(c.received[1]).toMatchObject({ text: '960000 bytes' })

    c.ws.send(Buffer.alloc(MAX_MESSAGE_BYTES + 1))
    expect(await c.closed).toBe(1009)
  })

  it('reports silence, failures and bad messages, and keeps going', async () => {
    const c = openSocket(server.origin, 'token-hana')
    await c.opened
    c.send(START)
    c.ws.send(say(''))
    await vi.waitFor(() => expect(c.types()).toEqual(['ready', 'no_speech']))

    generateResponse.mockRejectedValueOnce(new Error('overloaded'))
    c.ws.send(say('first'))
    await vi.waitFor(() => expect(c.received.at(-1)).toMatchObject({ code: 'turn_failed' }))
    c.ws.send('not json')
    await vi.waitFor(() => expect(c.received.at(-1)).toMatchObject({ code: 'bad_message' }))
    synthesizeSpeech.mockRejectedValueOnce(new Error('no credits'))
    c.ws.send(say('second'))
    await vi.waitFor(() => expect(c.types().at(-1)).toBe('pronunciation'))

    expect(c.received.at(-2)).toMatchObject({ code: 'speech_failed' })
    // The failed turn left nothing behind.
    expect(contents(rows()[0])).toEqual(['second', 're: second'])
  })
})

describe('voice auth', () => {
  beforeEach(() => addUser(supabase.db, 'free-user', 'free'))

  it.each([
    ['a missing token', undefined, 4001],
    ['an invalid token', 'forged', 4003],
    ['a free plan', 'token-free-user', 4004],
  ])('rejects %s', async (_, token, code) => {
    const c = openSocket(server.origin, token)
    await c.opened
    c.send(START)
    c.ws.send(say('hello'))

    expect(await c.closed).toBe(code)
    expect(c.received).toEqual([])
    expect(transcribeAudio).not.toHaveBeenCalled()
  })

  it('does not call a token invalid when Supabase is unreachable', async () => {
    supabase.db.authError = new AuthRetryableFetchError('fetch failed', 0)
    expect(await openSocket(server.origin, 'token-hana').closed).toBe(1011)
  })

  it('does not resume the session of another user', async () => {
    addUser(supabase.db, 'mallory')
    const victim = openSocket(server.origin, 'token-hana')
    await victim.opened
    victim.send(START)
    victim.ws.send(say('secret'))
    await vi.waitFor(() => expect(victim.types()).toContain('pronunciation'))
    const { sessionId } = victim.received[0] as { sessionId: string }

    const attacker = openSocket(server.origin, 'token-mallory')
    await attacker.opened
    attacker.send({ ...START, sessionId })
    await vi.waitFor(() => expect(attacker.received).toHaveLength(1))

    expect(attacker.received[0]).toMatchObject({ type: 'ready' })
    expect(attacker.received[0]).not.toHaveProperty('messages')
    expect((attacker.received[0] as { sessionId: string }).sessionId).not.toBe(sessionId)
  })
})

describe('voice reconnect', () => {
  const clients: VoiceClient[] = []

  function connect({ mode = 'voice_chat' as VoiceMode, token = 'token-hana' as string | null } = {}) {
    vi.stubGlobal('window', { location: { href: `${server.origin}/ja/dashboard/ai-voice` } })
    vi.stubGlobal('WebSocket', WebSocket)
    const messages: ServerMessage[] = []
    const failures: VoiceFailure[] = []
    const getToken = vi.fn(async () => token)
    const client = new VoiceClient({
      params: { mode, level: 'B1', name: 'Hana' },
      getToken,
      onMessage: (m) => messages.push(m),
      onAudio: () => {},
      onReconnecting: () => {},
      onFailure: (reason) => failures.push(reason),
    })
    clients.push(client)
    void client.connect()
    const count = (type: ServerMessage['type']) => messages.filter((m) => m.type === type).length
    return {
      client,
      getToken,
      messages,
      failures,
      count,
      say: (text: string) => client.sendAudio(new Uint8Array(say(text)).buffer),
      until: (type: ServerMessage['type'], n = 1) =>
        vi.waitFor(() => expect(count(type)).toBeGreaterThanOrEqual(n), { timeout: 5000 }),
    }
  }

  afterEach(() => clients.splice(0).forEach((c) => c.close()))

  it('continues the conversation across the function time limit, with XP once', async () => {
    server.limits.push(HANDOVER_LEAD_MS + 400)
    const c = connect()
    c.say('one')
    await c.until('pronunciation')
    await c.until('ready', 2)
    c.say('two')
    await c.until('pronunciation', 2)
    c.client.stop()
    await c.until('session_end')

    expect(server.connections()).toBe(2)
    expect(c.getToken).toHaveBeenCalledTimes(2)
    expect(histories).toEqual([[], ['one', 're: one']])
    expect(rows()).toHaveLength(1)
    expect(contents(rows()[0])).toEqual(['one', 're: one', 'two', 're: two'])
    expect(c.messages.at(-1)).toMatchObject({
      summary: { message_count: 4, pronunciation_score: 80 },
    })
    expect(supabase.db.ledger).toHaveLength(1)
  })

  it('finishes the current turn before handing over', async () => {
    server.limits.push(HANDOVER_LEAD_MS + 100)
    generateResponse.mockImplementationOnce(async () => {
      await new Promise((r) => setTimeout(r, 400))
      return 'slow reply'
    })
    const c = connect()
    c.say('one')
    await c.until('ready', 2)

    expect(c.count('response_text')).toBe(1)
    expect(generateResponse).toHaveBeenCalledTimes(1)
  })

  it('sends a recording again when the connection drops before the reply', async () => {
    generateResponse.mockImplementationOnce(async () => {
      server.cut()
      await new Promise((r) => setTimeout(r, 50))
      return 'never delivered'
    })
    const c = connect()
    c.say('one')
    await c.until('response_text')

    expect(server.connections()).toBe(2)
    expect(contents(rows()[0])).toEqual(['one', 're: one'])
  })

  it('does not repeat a turn that was saved but whose reply was lost', async () => {
    supabase.db.onSave = () => {
      supabase.db.onSave = () => {}
      server.cut()
    }
    const c = connect()
    c.say('one')
    await c.until('ready', 2)
    c.say('two')
    await c.until('response_text')

    expect(c.messages.filter((m) => m.type === 'ready')[1]).toMatchObject({
      messages: [{ content: 'one' }, { content: 're: one' }],
    })
    expect(contents(rows()[0])).toEqual(['one', 're: one', 'two', 're: two'])
  })

  it('sends what was recorded while disconnected', async () => {
    const c = connect()
    await c.until('ready')
    server.cut()
    await vi.waitFor(() => expect(c.client['ready']).toBe(false))
    c.say('offline')
    await c.until('response_text')

    expect(contents(rows()[0])).toEqual(['offline', 're: offline'])
  })

  it('awards XP once when ending the session has to be repeated', async () => {
    const c = connect()
    c.say('one')
    await c.until('pronunciation')
    // Lose the connection after the award but before the summary arrives.
    const insert = supabase.db.ledger.push.bind(supabase.db.ledger)
    supabase.db.ledger.push = (...added) => {
      server.cut()
      return insert(...added)
    }
    c.client.stop()
    await c.until('session_end')

    expect(server.connections()).toBe(2)
    expect(supabase.db.ledger).toHaveLength(1)
    expect(supabase.db.users.get('hana')).toMatchObject({ xp: 50 })
  })

  it('gives up without retrying when the token is rejected or missing', async () => {
    const rejected = connect({ token: 'forged' })
    await vi.waitFor(() => expect(rejected.failures).toEqual(['unauthorized']))
    const signedOut = connect({ token: null })
    await vi.waitFor(() => expect(signedOut.failures).toEqual(['unauthorized']))

    expect(server.connections()).toBe(1)
  })
})
