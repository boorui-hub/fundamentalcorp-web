import { test } from 'node:test'
import assert from 'node:assert/strict'
import { EventEmitter } from 'node:events'
import { createCloudflareNeonPg } from '../lib/cf-neon-pg'

test('CloudflareNeonPool uses stateless neon() HTTP fetch for query() when available', async () => {
  const calls: Array<{ text: string; params: unknown[] | undefined; opts: unknown }> = []
  class UnusedClient extends EventEmitter {
    async connect() { throw new Error('should not use WebSocket Client for query()') }
    async query() { return { rows: [] } }
    async end() {}
  }

  const wrapped = createCloudflareNeonPg({
    Client: UnusedClient,
    neon: (_connStr: string) => ({
      async query(text: string, params?: unknown[], opts?: unknown) {
        calls.push({ text, params, opts })
        return { rows: [[1]], fields: [], command: 'SELECT', rowCount: 1 }
      },
    }),
  }) as any

  const pool = new wrapped.Pool({ connectionString: 'postgres://neon.tech/db' })
  const res = await pool.query({ text: 'SELECT $1::int', values: [42], rowMode: 'array' })
  assert.deepEqual(res.rows, [[1]])
  assert.deepEqual(calls, [{ text: 'SELECT $1::int', params: [42], opts: { arrayMode: true, fullResults: true } }])
})

test('CloudflareNeonPool falls back to Client per query when neon() is not provided', async () => {
  const events: string[] = []
  class FakeClient extends EventEmitter {
    async connect() { events.push('connect') }
    async query(sql: unknown) {
      events.push(`query:${String(sql)}`)
      if (sql === 'FAIL') throw new Error('boom')
      return { rows: [{ ok: 1 }] }
    }
    async end() { events.push('end') }
  }

  const wrapped = createCloudflareNeonPg({ Client: FakeClient }) as any
  const pool = new wrapped.Pool({ connectionString: 'postgres://test' })

  const res = await pool.query('SELECT 1')
  assert.deepEqual(res, { rows: [{ ok: 1 }] })
  assert.deepEqual(events, ['connect', 'query:SELECT 1', 'end'])

  events.length = 0
  await assert.rejects(() => pool.query('FAIL'), /boom/)
  assert.deepEqual(events, ['connect', 'query:FAIL', 'end'])
})

test('CloudflareNeonPool.connect is lazy until first query and closes on release', async () => {
  const events: string[] = []
  class FakeClient extends EventEmitter {
    async connect() { events.push('connect') }
    async query(sql: unknown) {
      events.push(`query:${String(sql)}`)
      return { rows: [] }
    }
    async end() { events.push('end') }
  }

  const wrapped = createCloudflareNeonPg({ Client: FakeClient }) as any
  const pool = new wrapped.Pool({})

  const idleClient = await pool.connect()
  idleClient.prependListener('error', () => {})
  assert.deepEqual(events, [])

  const txClient = await pool.connect()
  await txClient.query('BEGIN')
  await txClient.query('COMMIT')
  await txClient.release()
  assert.deepEqual(events, ['connect', 'query:BEGIN', 'query:COMMIT', 'end'])
})
