type Row = Record<string, unknown>
type DbError = { code: string; message: string }
type Result = { data: unknown; error: DbError | null }

const PRIMARY_KEYS: Record<string, string> = {
  processed_stripe_events: 'event_id',
  account_deletion_requests: 'user_id',
}

// In-memory stand-in for the parts of supabase-js the billing code uses. Like
// the real client it RETURNS errors instead of throwing, and it enforces
// primary keys, because the billing code relies on both.
export function createFakeBillingDb(seed: Record<string, Row[]> = {}) {
  const tables: Record<string, Row[]> = structuredClone(seed)
  // "table.operation" entries that should fail, e.g. "credits.insert".
  const failOn = new Set<string>()
  let nextId = 1

  // `denied` lists writes row-level security refuses for this client.
  function client(denied: string[] = []) {
    return { from: (table: string) => query(table, denied) }
  }

  function query(table: string, denied: string[]) {
    const pk = PRIMARY_KEYS[table] ?? 'id'
    const rows = () => (tables[table] ??= [])
    const filters: ((r: Row) => boolean)[] = []
    let op: 'select' | 'insert' | 'update' | 'delete' = 'select'
    let payload: Row = {}
    let ignoreDuplicates = false

    const run = (): Result => {
      if (failOn.has(`${table}.${op}`)) {
        return { data: null, error: { code: 'XX000', message: `${table}.${op} failed` } }
      }
      if (denied.includes(`${table}.${op}`)) {
        return { data: null, error: { code: '42501', message: 'violates row-level security policy' } }
      }
      if (op === 'insert') {
        const row = { ...payload, [pk]: payload[pk] ?? `row-${nextId++}` }
        if (rows().some((r) => r[pk] === row[pk])) {
          return ignoreDuplicates
            ? { data: [], error: null }
            : { data: null, error: { code: '23505', message: 'duplicate key' } }
        }
        rows().push(row)
        return { data: [row], error: null }
      }
      const hit = rows().filter((r) => filters.every((f) => f(r)))
      if (op === 'update') hit.forEach((r) => Object.assign(r, payload))
      if (op === 'delete') tables[table] = rows().filter((r) => !hit.includes(r))
      return { data: structuredClone(hit), error: null }
    }

    const one = (required: boolean) => async (): Promise<Result> => {
      const { data, error } = run()
      if (error) return { data: null, error }
      const row = (data as Row[])[0] ?? null
      return { data: row, error: !row && required ? { code: 'PGRST116', message: 'no rows' } : null }
    }

    const q = {
      select: () => q,
      insert: (r: Row) => ((op = 'insert'), (payload = r), q),
      upsert: (r: Row, o: { onConflict: string; ignoreDuplicates: boolean }) => {
        op = 'insert'
        payload = r
        ignoreDuplicates = o.ignoreDuplicates && o.onConflict === pk
        return q
      },
      update: (r: Row) => ((op = 'update'), (payload = r), q),
      delete: () => ((op = 'delete'), q),
      eq: (c: string, v: unknown) => (filters.push((r) => r[c] === v), q),
      neq: (c: string, v: unknown) => (filters.push((r) => r[c] !== v), q),
      in: (c: string, v: unknown[]) => (filters.push((r) => v.includes(r[c])), q),
      gt: (c: string, v: string) => (filters.push((r) => String(r[c]) > v), q),
      or: (expr: string) => {
        const parts = expr.split(',').map((p) => p.split('.eq.'))
        filters.push((r) => parts.some(([c, v]) => r[c] === v))
        return q
      },
      limit: () => q,
      single: one(true),
      maybeSingle: one(false),
      then: (ok: (r: Result) => unknown, no?: (e: unknown) => unknown) =>
        Promise.resolve(run()).then(ok, no),
    }
    return q
  }

  return { client, failOn, rows: (table: string) => tables[table] ?? [] }
}
