import nextEnv from '@next/env'
nextEnv.loadEnvConfig(process.cwd())
;(process.env as any).NODE_ENV = 'development'

const { getPayload } = await import('payload')
const { default: config } = await import('../payload.config')

console.log('Initializing payload with push: true to sync DB schema...');
const p = await getPayload({ config })
console.log('Database schema synced successfully!');
await p.destroy();
process.exit(0);
