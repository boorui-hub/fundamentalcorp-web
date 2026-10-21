process.env.NODE_ENV = 'production'
import nextEnv from '@next/env'
nextEnv.loadEnvConfig(process.cwd())
const { getPayload } = await import('payload')
const { default: config } = await import('../payload.config.ts')
const p = await getPayload({ config })
const ss = await p.findGlobal({ slug: 'site-settings', overrideAccess: false }).catch(() => null)
const sb = await p.findGlobal({ slug: 'site-builder', overrideAccess: false }).catch(() => null)
console.log('activeTemplate:', ss?.theme?.activeTemplate, '| builder override:', sb?.builder?.template)
await p.destroy()
