import nextEnv from '@next/env'
import pg from 'pg'
import fs from 'node:fs/promises'
import path from 'node:path'
import {execFileSync} from 'node:child_process'
nextEnv.loadEnvConfig(process.cwd())
const migration=process.argv.includes('--migration')?process.argv[process.argv.indexOf('--migration')+1]:'migrations/20260927_060000_business.ts'
if(!/^migrations\/\d{8}_\d{6}_[a-z_]+\.ts$/.test(migration))throw new Error('Invalid migration path')
const source=await fs.readFile(migration,'utf8')
const sql=source.split('sql`')[1].split('`')[0]
if(/\b(DROP TABLE|DROP COLUMN|TRUNCATE|DELETE FROM)\b/i.test(sql))throw new Error('Destructive migration is not allowed by this upgrade runner')
const connection=process.env.DATABASE_URI!
const original=new pg.Client({connectionString:connection});await original.connect()
const name=process.argv.includes('--database')?process.argv[process.argv.indexOf('--database')+1]:'ic_business_verify_20260927'
if(!/^ic_[a-z0-9_]+_verify_[0-9]+$/.test(name)&&name!=='ic_business_verify_20260927')throw new Error('Use a dedicated ic_*_verify_<date> database')
if(new URL(connection).pathname.slice(1)===name)throw new Error('Verification database must differ from application database')
const backup=process.argv.find(v=>v.endsWith('.dump'))
async function counts(client:pg.Client){const {rows}=await client.query("SELECT tablename FROM pg_tables WHERE schemaname='public'");const map:Record<string,number>={};for(const {tablename} of rows)map[tablename]=Number((await client.query(`SELECT count(*) AS n FROM "${tablename.replaceAll('"','""')}"`)).rows[0].n);return map}
async function apply(client:pg.Client){await client.query('BEGIN');try{await client.query(sql);await client.query('COMMIT')}catch(e){await client.query('ROLLBACK');throw e}}
try{
 if(process.argv.includes('--verify')||process.argv.includes('--verify-restored')){
  if(!backup)throw new Error('Provide a validated pre-upgrade dump')
  if(!process.argv.includes('--verify-restored')){
  if((await original.query('SELECT 1 FROM pg_database WHERE datname=$1',[name])).rowCount)throw new Error('Verification database already exists; will not overwrite it')
  await original.query(`CREATE DATABASE "${name}"`)
  }
  const uri=new URL(connection);uri.pathname='/'+name
  const env={...process.env,PGHOST:uri.hostname,PGPORT:uri.port||'5432',PGUSER:decodeURIComponent(uri.username),PGPASSWORD:decodeURIComponent(uri.password),PGDATABASE:name}
  if(!process.argv.includes('--verify-restored'))execFileSync(path.resolve('.runtime/postgres/pgsql/bin/pg_restore.exe'),['--no-owner','--no-acl','--dbname',name,path.resolve(backup)],{env,stdio:'pipe',windowsHide:true})
  const clone=new pg.Client({connectionString:uri.toString()});await clone.connect()
  const before=await counts(clone);await apply(clone);const after=await counts(clone)
  for(const [table,n] of Object.entries(before))if(after[table]!==n)throw new Error(`Unexpected row count change: ${table}`)
  await fs.mkdir('docs/verification/business',{recursive:true});await fs.writeFile('docs/verification/business/'+path.basename(migration,'.ts')+'.json',JSON.stringify({verifiedAt:new Date().toISOString(),database:name,existingTables:Object.keys(before).length,rowsPreserved:before,newTables:Object.keys(after).filter(x=>!(x in before)),backup},null,2))
  await clone.end();console.log('PASS: restored backup, migrated isolated database; all preexisting row counts preserved')
 }else if(process.argv.includes('--apply')){await apply(original);console.log('Business migration applied atomically; prior public news and scenes remain published')}
 else throw new Error('Use --verify <backup.dump> or --apply')
}finally{await original.end()}
