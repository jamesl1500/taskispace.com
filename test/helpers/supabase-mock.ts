import { vi } from 'vitest'

export interface QueryResult {
  data?: unknown
  error?: unknown
}

/**
 * A chainable, thenable stand-in for a Supabase query builder.
 * Every builder method returns the same builder and records the call, and
 * awaiting it (or calling single()/maybeSingle()) resolves to `result`.
 */
export function createQueryBuilder(result: QueryResult = { data: null, error: null }) {
  const calls: Array<{ method: string; args: unknown[] }> = []
  const resolved = { data: null, error: null, ...result }

  const target: Record<string, unknown> = {}
  const builder: unknown = new Proxy(target, {
    get(_t, prop: string) {
      if (prop === 'then') {
        return (resolve: (v: unknown) => unknown, reject?: (e: unknown) => unknown) =>
          Promise.resolve(resolved).then(resolve, reject)
      }
      if (prop === 'calls') return calls
      return (...args: unknown[]) => {
        calls.push({ method: prop, args })
        return builder
      }
    },
  })
  return builder as Record<string, (...args: unknown[]) => unknown> & {
    calls: typeof calls
    then: PromiseLike<unknown>['then']
  }
}

/** Builds a fake client whose `from(table)` returns the builder registered for that table. */
export function createSupabaseMock(tables: Record<string, QueryResult> = {}) {
  const builders: Record<string, ReturnType<typeof createQueryBuilder>> = {}
  const from = vi.fn((table: string) => {
    builders[table] ??= createQueryBuilder(tables[table])
    return builders[table]
  })
  return { client: { from }, from, builders }
}
