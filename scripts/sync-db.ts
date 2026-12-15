import nextEnv from '@next/env'
nextEnv.loadEnvConfig(process.cwd())
;(process.env as any).NODE_ENV = 'development'
/* 只对本地开发库使用：payload.config.ts 默认 push:false（生产 Worker 不能自动改表），
   PAYLOAD_PUSH=1 只在 connect() 里且 NODE_ENV 非 production 时生效。 */
process.env.PAYLOAD_PUSH = '1'

const { getPayload } = await import('payload')
const { default: config } = await import('../payload.config')

console.log('Initializing payload with push: true to sync DB schema...')
const p = await getPayload({ config })
console.log('Database schema synced successfully!')
await p.destroy()
process.exit(0)
