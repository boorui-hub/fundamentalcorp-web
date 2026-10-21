import nextEnv from '@next/env'
import fs from 'node:fs/promises'
nextEnv.loadEnvConfig(process.cwd())
Object.assign(process.env,{NODE_ENV:'production'})
const {getPayload}=await import('payload')
const {default:config}=await import('../payload.config')
const p=await getPayload({config})
const db=p.db as any
const kit=db.requireDrizzleKit()
const snapshot=await kit.generateDrizzleJson(db.schema)
const base='backups/business-schema-before.json'
if(process.argv.includes('--before')){await fs.writeFile(base,JSON.stringify(snapshot,null,2));console.log('Saved schema baseline')}
else{
 const source=process.argv.includes('--from')?process.argv[process.argv.indexOf('--from')+1]:base
 const stem=process.argv.includes('--to')?process.argv[process.argv.indexOf('--to')+1]:'20260927_060000_business'
 if(!/^\d{8}_\d{6}_[a-z_]+$/.test(stem))throw new Error('Invalid migration name')
 const before=JSON.parse(await fs.readFile(source,'utf8'))
 const statements:string[]=await kit.generateMigration(before,snapshot)
 await fs.writeFile(`migrations/${stem}.json`,JSON.stringify(snapshot,null,2),{flag:'wx'})
 await fs.writeFile(`migrations/${stem}.ts`,`import {type MigrateUpArgs,type MigrateDownArgs,sql} from '@payloadcms/db-postgres'\nexport async function up({db}:MigrateUpArgs){await db.execute(sql\`\n${statements.join('\n')}\n\`)}\nexport async function down({db}:MigrateDownArgs){throw new Error('Business migration contains business records. Restore the verified database and file backup instead of deleting them.')}\n`,{flag:'wx'})
 console.log('Generated',statements.length,'statements')
}
await p.destroy();process.exit(0)
