import nextEnv from '@next/env'
import fs from 'node:fs/promises'
nextEnv.loadEnvConfig(process.cwd())
const {getPayload}=await import('payload'),{default:config}=await import('../payload.config')
const p=await getPayload({config})
const theme=await p.findGlobal({slug:'theme-config'})
await fs.writeFile('backups/ui-before-thundersoft/theme.json',JSON.stringify(theme,null,2))
await p.updateGlobal({slug:'theme-config',data:{activeTemplate:'dark-tech'}})
console.log('Activated dark-tech; previous template:',theme.activeTemplate)
await p.destroy()
process.exit(0)
