import nextEnv from '@next/env'
import pg from 'pg'
import fs from 'node:fs/promises'
import assert from 'node:assert/strict'
nextEnv.loadEnvConfig(process.cwd())
const c=new pg.Client({connectionString:process.env.DATABASE_URI});await c.connect()
try{
 const tables=(await c.query("SELECT tablename FROM pg_tables WHERE schemaname='public' ORDER BY tablename")).rows
 const residuals:Record<string,number>={}
 for(const {tablename} of tables){assert.match(tablename,/^[a-zA-Z0-9_]+$/);const result=await c.query('SELECT COUNT(*) AS n FROM "'+tablename+'" AS t WHERE row_to_json(t)::text LIKE $1',['%closed-loop-%']);if(Number(result.rows[0].n))residuals[tablename]=Number(result.rows[0].n)}
 const theme=(await c.query('SELECT active_template FROM theme_config')).rows
 const builder=(await c.query('SELECT template, _status FROM site_builder')).rows
 const counts=(await c.query('SELECT (SELECT COUNT(*) FROM leads) AS leads,(SELECT COUNT(*) FROM analytics) AS analytics,(SELECT COUNT(*) FROM users) AS users')).rows[0]
 await fs.writeFile('docs/verification/closed-loop-cleanup.json',JSON.stringify({at:new Date().toISOString(),tablesChecked:tables.length,residuals,theme,builder,counts},null,2))
 assert.deepEqual(residuals,{});console.log('PASS all '+tables.length+' tables contain zero closed-loop fixtures; original theme:',theme)
}finally{await c.end()}
