import nextEnv from '@next/env'
import pg from 'pg'
import fs from 'node:fs/promises'
nextEnv.loadEnvConfig(process.cwd())
const source=await fs.readFile('migrations/20260926_163000_hero_media.ts','utf8')
const client=new pg.Client({connectionString:process.env.DATABASE_URI})
await client.connect()
try{await client.query('BEGIN');await client.query(source.split('sql`')[1].split('`')[0]);await client.query('COMMIT');console.log('Hero media fields applied; existing site settings preserved')}catch(e){await client.query('ROLLBACK');throw e}finally{await client.end()}
