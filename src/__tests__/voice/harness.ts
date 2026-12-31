import { AsyncLocalStorage } from 'node:async_hooks'
import http from 'node:http'
import type { AddressInfo } from 'node:net'
import type { Duplex } from 'node:stream'
import { NextRequest } from 'next/server'
import { WebSocket } from 'ws'
import type { ServerMessage } from '@/lib/voice/protocol'

type Row = Record<string, unknown>

/** The few tables the voice route touches, kept in memory. */
export function createFakeSupabase() {
  const db = {
    users: new Map<string, Row>(),
    conversations: new Map<string, Row>(),
    ledger: [] as Row[],
    tokens: new Map<string, string>(),
    authError: null as Error | null,
    /** Runs after a conversation was stored. */
    onSave: () => {},
  }

  const client = {
    auth: {
      getUser: async (token: string) => {
        if (db.authError) return { data: { user: null }, error: db.authError }
        const id = db.tokens.get(token)
        return id
          ? { data: { user: { id } }, error: null }
          : { data: { user: null }, error: new Error('invalid JWT') }
      },
    },
    from(table: string) {
      if (table === 'xp_ledger') {
        return {
          // Enforces xp_ledger_user_source_source_id_uniq, like the database.
          insert: async (row: Row) => {
            const duplicate = db.ledger.some(
              (r) =>
                r.user_id === row.user_id && r.source === row.source && r.source_id === row.source_id
            )
            if (duplicate) return { error: { code: '23505' } }
            db.ledger.push(row)
            return { error: null }
          },
        }
      }

      if (table === 'ai_conversations') {
        return {
          upsert: async (row: Row) => {
            db.conversations.set(row.id as string, structuredClone(row))
            db.onSave()
            return { error: null }
          },
          select: () => {
            const filters: Row = {}
            const query = {
              eq(column: string, value: unknown) {
                filters[column] = value
                return query
              },
              maybeSingle: async () => {
                const row = db.conversations.get(filters.id as string)
                const visible = row && row.user_id === filters.user_id
                return { data: visible ? structuredClone(row) : null, error: null }
              },
            }
            return query
          },
        }
      }

      if (table === 'users') {
        return {
          select: () => ({
            eq: (_: string, id: string) => ({
              single: async () => ({ data: db.users.get(id) ?? null, error: null }),
            }),
          }),
          update: (values: Row) => ({
            eq: async (_: string, id: string) => {
              db.users.set(id, { ...db.users.get(id), ...values })
              return { error: null }
            },
          }),
        }
      }

      // awardXP looks for achievements; there are none to unlock here.
      const none = { data: [], error: null }
      return { select: () => Object.assign(Promise.resolve(none), { eq: async () => none }) }
    },
  }

  return { db, client }
}

export function addUser(db: ReturnType<typeof createFakeSupabase>['db'], id: string, tier = 'pro') {
  db.tokens.set(`token-${id}`, id)
  db.users.set(id, {
    subscription_tier: tier,
    xp: 0,
    level: 1,
    streak_days: 0,
    last_activity_date: null,
    streak_freezes_remaining: 0,
    longest_streak: 0,
  })
}

interface VercelContext {
  upgradeWebSocket: () => { req: http.IncomingMessage; socket: Duplex; head: Buffer }
  waitUntil: (promise: Promise<unknown>) => void
  deadline?: number
}

/**
 * Serves the route on a real socket, giving it the request context that the
 * Vercel runtime provides and that upgradeWebSocket() relies on.
 */
export async function serveRoute(GET: (request: NextRequest) => Promise<Response>) {
  const context = new AsyncLocalStorage<VercelContext>()
  Object.assign(globalThis, {
    [Symbol.for('@vercel/request-context')]: { get: () => context.getStore() },
  })

  const sockets: Duplex[] = []
  const background: Promise<unknown>[] = []
  /** Time until the function limit, one entry per upcoming connection. */
  const limits: number[] = []

  const server = http.createServer()
  server.on('upgrade', (req, socket, head) => {
    sockets.push(socket)
    const limit = limits.shift()
    void context.run(
      {
        upgradeWebSocket: () => ({ req, socket, head }),
        waitUntil: (promise) => background.push(promise),
        deadline: limit === undefined ? undefined : Date.now() + limit,
      },
      () => GET(new NextRequest(`http://localhost${req.url}`))
    )
  })
  await new Promise<void>((resolve) => server.listen(0, resolve))

  return {
    origin: `http://localhost:${(server.address() as AddressInfo).port}`,
    limits,
    connections: () => sockets.length,
    /** Cuts the newest connection without a closing handshake. */
    cut: () => sockets.at(-1)!.destroy(),
    settled: () => Promise.all(background),
    close: async () => {
      sockets.forEach((s) => s.destroy())
      await new Promise((resolve) => server.close(resolve))
    },
  }
}

/** A bare protocol client, for checking exactly what the server sends. */
export function openSocket(origin: string, token?: string) {
  const query = token === undefined ? '' : `?token=${token}`
  const ws = new WebSocket(`${origin.replace('http', 'ws')}/api/voice${query}`)
  const received: Array<ServerMessage | Buffer> = []
  ws.on('message', (data, isBinary) => {
    received.push(isBinary ? (data as Buffer) : JSON.parse(data.toString()))
  })
  const closed = new Promise<number>((resolve) => ws.on('close', resolve))
  return {
    ws,
    received,
    closed,
    types: () => received.map((m) => (Buffer.isBuffer(m) ? 'audio' : m.type)),
    opened: new Promise<void>((resolve) => ws.on('open', resolve)),
    send: (message: unknown) => ws.send(JSON.stringify(message)),
  }
}
