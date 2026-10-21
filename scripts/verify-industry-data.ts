import nextEnv from '@next/env'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import pg from 'pg'
nextEnv.loadEnvConfig(process.cwd())
/* 该脚本会建schema、临时改写站点全局设置并创建/删除产品与线索，必须确认连的是本地实例。 */
const uri=process.env.DATABASE_URI||''
let dbHost=''
try{dbHost=new URL(uri).hostname}catch{dbHost=''}
assert.ok(['localhost','127.0.0.1','[::1]','::1'].includes(dbHost),`拒绝在非本地数据库上运行（当前 host: ${dbHost||'无法解析'}）。不要对生产数据库执行。`)
const client=new pg.Client({connectionString:process.env.DATABASE_URI})
await client.connect()
try{
 await client.query('BEGIN')
 await client.query('CREATE SCHEMA ui_migration_verify')
 await client.query('SET LOCAL search_path TO ui_migration_verify')
 await client.query('CREATE TABLE media(id serial PRIMARY KEY); CREATE TABLE site_settings(id serial PRIMARY KEY,brand_name varchar); INSERT INTO site_settings(brand_name) VALUES (\'Preserved\')')
 const migration=await fs.readFile('migrations/20260926_163000_hero_media.ts','utf8')
 await client.query(migration.split('sql`')[1].split('`')[0])
 assert.equal((await client.query('SELECT brand_name,hero_video_u_r_l,hero_poster_id FROM site_settings')).rows[0].brand_name,'Preserved')
 await client.query(migration.split('sql`')[2].split('`')[0])
 assert.equal((await client.query('SELECT brand_name FROM site_settings')).rows[0].brand_name,'Preserved')
 await client.query('ROLLBACK')
 console.log('PASS isolated hero migration up/down preserves site settings')
}finally{await client.end()}
const {getPayload}=await import('payload'),{default:config}=await import('../payload.config')
const payload=await getPayload({config})
try{
 const path='.runtime/industry-fixture.json'
 if(process.argv.includes('cleanup')){
  const state=JSON.parse(await fs.readFile(path,'utf8'))
  await payload.updateGlobal({slug:'site-settings',data:state.settings})
  await payload.delete({collection:'products',id:state.id})
  await payload.delete({collection:'leads',where:{email:{equals:'ui-industry-20260926@example.com'}}})
  await fs.unlink(path)
  console.log('Restored site media settings and removed verification product/lead')
 }else{
  const settings=await payload.findGlobal({slug:'site-settings'})
  const state={settings:{heroVideoURL:settings.heroVideoURL||null,heroPoster:typeof settings.heroPoster==='object'?settings.heroPoster?.id:settings.heroPoster||null},id:0}
  const d=await payload.create({collection:'products',data:{name:'UI 验证型号（临时）',slug:'ui-industry-verification',category:'eMMC',publicationStatus:'published',isSample:true,noIndex:true,capacity:'32GB',interface:'eMMC 5.1',temperature:'-40–85°C',package:'验证封装',applications:['industrial']}})
  state.id=d.id
  await fs.mkdir('.runtime',{recursive:true});await fs.writeFile(path,JSON.stringify(state))
  await payload.updateGlobal({slug:'site-settings',data:{heroVideoURL:'/videos/ui-verification.mp4'}})
  console.log('Temporary product and video fixture ready')
 }
}finally{await payload.destroy()}
process.exit(0)
