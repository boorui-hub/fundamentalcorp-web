import { EventEmitter } from 'node:events'

export interface NeonClientLike extends EventEmitter {
  connect: () => Promise<void>
  query: (...args: unknown[]) => Promise<unknown>
  end: () => Promise<void>
}

export type NeonHttpQueryFn = {
  query: (
    queryWithPlaceholders: string,
    params?: unknown[],
    queryOpts?: { arrayMode?: boolean; fullResults?: boolean },
  ) => Promise<unknown>
}

export interface NeonPgModuleLike {
  Client: new (options: Record<string, unknown>) => NeonClientLike
  neon?: (connectionString: string, opts?: { fullResults?: boolean }) => NeonHttpQueryFn
}

function normalizeQueryArgs(
  queryTextOrConfig: unknown,
  values?: unknown,
): { text: string; params: unknown[]; arrayMode: boolean } {
  if (typeof queryTextOrConfig === 'string') {
    return {
      text: queryTextOrConfig,
      params: Array.isArray(values) ? values : [],
      arrayMode: false,
    }
  }
  if (queryTextOrConfig && typeof queryTextOrConfig === 'object') {
    const cfg = queryTextOrConfig as { text?: string; values?: unknown[]; rowMode?: string }
    return {
      text: cfg.text || '',
      params: Array.isArray(cfg.values) ? cfg.values : Array.isArray(values) ? values : [],
      arrayMode: cfg.rowMode === 'array',
    }
  }
  return { text: String(queryTextOrConfig || ''), params: [], arrayMode: false }
}

/**
 * Creates a `pg`-compatible module wrapper for Cloudflare Workers + Neon.
 *
 * - `pool.query()` uses Neon's stateless HTTP `fetch()` driver (`neon()`) when
 *   available, avoiding WebSocket handshakes and cross-request I/O errors.
 * - `pool.connect()` is lazy until the first query and closes the WebSocket
 *   client on `release()`, so Payload's startup `connectWithReconnect` probe
 *   never opens or leaks a cross-request WebSocket.
 */
export function createCloudflareNeonPg<T extends NeonPgModuleLike>(neonPg: T): T {
  class CloudflareNeonPool extends EventEmitter {
    private readonly options: Record<string, unknown>

    constructor(options: Record<string, unknown> = {}) {
      super()
      this.options = options
    }

    private createClient(): NeonClientLike {
      return new neonPg.Client(this.options)
    }

    async query(queryTextOrConfig: unknown, values?: unknown, callback?: (err: unknown, res?: unknown) => void): Promise<unknown> {
      let cb = callback
      let queryValues = values
      if (typeof values === 'function') {
        cb = values as (err: unknown, res?: unknown) => void
        queryValues = undefined
      }

      const connStr = typeof this.options.connectionString === 'string' ? this.options.connectionString : ''
      if (neonPg.neon && connStr) {
        const { text, params, arrayMode } = normalizeQueryArgs(queryTextOrConfig, queryValues)
        try {
          const httpSql = neonPg.neon(connStr, { fullResults: true })
          const res = await httpSql.query(text, params, { arrayMode, fullResults: true })
          if (cb) cb(null, res)
          return res
        } catch (err) {
          if (cb) {
            cb(err)
            return undefined
          }
          throw err
        }
      }

      const client = this.createClient()
      try {
        await client.connect()
        const res = queryValues !== undefined
          ? await client.query(queryTextOrConfig, queryValues)
          : await client.query(queryTextOrConfig)
        if (cb) cb(null, res)
        return res
      } catch (err) {
        if (cb) {
          cb(err)
          return undefined
        }
        throw err
      } finally {
        await client.end().catch(() => {})
      }
    }

    async connect(callback?: (err: unknown, client?: unknown, done?: (releaseErr?: unknown) => void) => void): Promise<unknown> {
      const pool = this
      let realClient: NeonClientLike | null = null
      let connectPromise: Promise<NeonClientLike> | null = null

      const proxy = new EventEmitter() as EventEmitter & {
        query: (...args: unknown[]) => Promise<unknown>
        release: (destroy?: boolean) => Promise<void>
        end: () => Promise<void>
      }

      const ensureConnected = async (): Promise<NeonClientLike> => {
        if (realClient) return realClient
        if (!connectPromise) {
          connectPromise = (async () => {
            const c = pool.createClient()
            c.on('error', (err: unknown) => {
              proxy.emit('error', err)
            })
            await c.connect()
            realClient = c
            return c
          })()
        }
        return connectPromise
      }

      proxy.query = async (...args: unknown[]) => {
        const c = await ensureConnected()
        return c.query(...args)
      }

      proxy.release = async () => {
        if (realClient) {
          const c = realClient
          realClient = null
          connectPromise = null
          await c.end().catch(() => {})
        }
      }

      proxy.end = proxy.release

      if (callback) {
        callback(null, proxy, () => {
          void proxy.release()
        })
        return undefined
      }
      return proxy
    }

    async end(): Promise<void> {
      // No persistent connections are held between requests.
    }
  }

  return {
    ...neonPg,
    Pool: CloudflareNeonPool,
  }
}
