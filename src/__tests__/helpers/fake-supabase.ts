type Row = Record<string, unknown>
type Result = { data: unknown; error: { message: string } | null }

// Minimal in-memory stand-in for the parts of supabase-js that account deletion
// uses. Deleting the auth user removes their rows, like the FK cascade does.
export function createFakeSupabase(tables: Record<string, Row[]>, avatars: string[] = []) {
  const state = { tables, avatars, deletedAuthUsers: [] as string[], failOn: new Set<string>() }

  function from(table: string) {
    const rows = () => (state.tables[table] ??= [])
    const filters: ((r: Row) => boolean)[] = []
    let op: 'select' | 'delete' = 'select'
    let inserted: Row[] | null = null
    let max = Infinity

    const run = (): Result => {
      if (state.failOn.has(table)) return { data: null, error: { message: `${table} failed` } }
      if (inserted) {
        rows().push(...inserted)
        return { data: inserted, error: null }
      }
      const hit = rows().filter((r) => filters.every((f) => f(r))).slice(0, max)
      if (op === 'delete') state.tables[table] = rows().filter((r) => !hit.includes(r))
      return { data: hit, error: null }
    }

    const q = {
      select: () => q,
      delete: () => ((op = 'delete'), q),
      insert: (r: Row) => ((inserted = [r]), q),
      upsert: (r: Row, o: { onConflict: string; ignoreDuplicates: boolean }) => {
        inserted = rows().some((x) => x[o.onConflict] === r[o.onConflict]) ? [] : [r]
        return q
      },
      eq: (c: string, v: unknown) => (filters.push((r) => r[c] === v), q),
      in: (c: string, v: unknown[]) => (filters.push((r) => v.includes(r[c])), q),
      gt: (c: string, v: string) => (filters.push((r) => String(r[c]) > v), q),
      lte: (c: string, v: string) => (filters.push((r) => String(r[c]) <= v), q),
      or: (expr: string) => {
        const parts = expr.split(',').map((p) => p.split('.eq.'))
        filters.push((r) => parts.some(([c, v]) => r[c] === v))
        return q
      },
      order: () => q,
      limit: (n: number) => ((max = n), q),
      maybeSingle: async () => {
        const { data, error } = run()
        return { data: (data as Row[] | null)?.[0] ?? null, error }
      },
      then: (ok: (r: Result) => unknown, no?: (e: unknown) => unknown) =>
        Promise.resolve(run()).then(ok, no),
    }
    return q
  }

  const client = {
    from,
    storage: {
      from: () => ({
        list: async (_dir: string, o: { search: string }) => ({
          data: state.avatars.filter((n) => n.includes(o.search)).map((name) => ({ name })),
          error: state.failOn.has('storage') ? { message: 'storage failed' } : null,
        }),
        remove: async (paths: string[]) => {
          state.avatars = state.avatars.filter((n) => !paths.includes(`avatars/${n}`))
          return { data: [], error: null }
        },
      }),
    },
    auth: {
      admin: {
        deleteUser: async (id: string) => {
          if (state.avatars.some((n) => n.startsWith(id))) {
            return { data: null, error: { message: 'user owns storage objects' } }
          }
          state.deletedAuthUsers.push(id)
          for (const t of Object.keys(state.tables)) {
            state.tables[t] = state.tables[t].filter((r) => r.id !== id && r.user_id !== id)
          }
          return { data: {}, error: null }
        },
      },
    },
  }
  return { client, state }
}
