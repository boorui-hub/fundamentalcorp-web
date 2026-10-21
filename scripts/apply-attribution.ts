import nextEnv from '@next/env'
import pg from 'pg'
import fs from 'node:fs/promises'
nextEnv.loadEnvConfig(process.cwd())
const source=await fs.readFile('migrations/20260926_095000_attribution.ts','utf8');const query=source.split('sql`')[1].split('`')[0]
const c=new pg.Client({connectionString:process.env.DATABASE_URI});await c.connect();try{await c.query('BEGIN');await c.query(query);await c.query('COMMIT');console.log('Attribution columns added; historical records unchanged')}catch(e){await c.query('ROLLBACK');throw e}finally{await c.end()}
