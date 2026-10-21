import nextEnv from '@next/env'
import pg from 'pg'
import fs from 'node:fs/promises'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {upgradeSQL} from '../migrations/20260928_133000_chip_atlas'
nextEnv.loadEnvConfig(process.cwd())
const source=new URL(process.env.DATABASE_URI!),name='ic_atlas_check_'+Date.now()
assert.ok(['localhost','127.0.0.1'].includes(source.hostname))
const admin=new pg.Client({connectionString:source.toString()});await admin.connect()
const temp=new URL(source);temp.pathname='/'+name
const connection=new pg.Client({connectionString:temp.toString()})
let connected=false,created=false
async function snapshot(c:pg.Client){const tables=await c.query("SELECT tablename FROM pg_tables WHERE schemaname='public' ORDER BY tablename");const counts:Record<string,number>={};for(const {tablename} of tables.rows){assert.match(tablename,/^[a-zA-Z0-9_]+$/);counts[tablename]=Number((await c.query('SELECT COUNT(*) AS n FROM "'+tablename+'"')).rows[0].n)}return counts}
async function verify(c:pg.Client){const r=await c.query("SELECT t.typname FROM pg_type t JOIN pg_enum e ON e.enumtypid=t.oid WHERE e.enumlabel='chip-atlas' AND t.typname=ANY($1)",[['enum_theme_config_active_template','enum_site_builder_template','enum__site_builder_v_version_template']]);assert.equal(r.rowCount,3)}
try{
 await admin.query('CREATE DATABASE "'+name+'"')
 created=true
 execFileSync('.runtime/postgres/pgsql/bin/pg_restore.exe',['--no-owner','--no-acl','--exit-on-error','--dbname',name,'backups/ic-storage-20260928T130946Z-1554e918.dump'],{env:{...process.env,PGHOST:source.hostname,PGPORT:source.port||'5432',PGUSER:decodeURIComponent(source.username),PGPASSWORD:decodeURIComponent(source.password)},stdio:'pipe',windowsHide:true})
 await connection.connect();connected=true
 const isolatedBefore=await snapshot(connection);await connection.query(upgradeSQL);await verify(connection);await connection.query(upgradeSQL);assert.deepEqual(await snapshot(connection),isolatedBefore)
 const localBefore=await snapshot(admin);await admin.query(upgradeSQL);await verify(admin);assert.deepEqual(await snapshot(admin),localBefore)
 await fs.writeFile('docs/verification/chip-atlas-migration.json',JSON.stringify({at:new Date().toISOString(),backup:'backups/ic-storage-20260928T130946Z-1554e918.dump',isolatedRestore:true,idempotent:true,enumCount:3,isolatedBefore,isolatedAfter:await snapshot(connection),localBefore,localAfter:await snapshot(admin)},null,2));console.log('PASS backup restore, migration, idempotence and all table counts; local enum migration applied')
}finally{if(connected)await connection.end();if(created)await admin.query('DROP DATABASE IF EXISTS "'+name+'"');await admin.end()}
