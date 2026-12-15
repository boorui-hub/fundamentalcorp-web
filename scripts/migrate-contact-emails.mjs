/* 站点设置新增三个对外邮箱渠道（contactEmailInfo / Sales / Partners）后的数据库补列脚本。
   payload.config.ts 的 postgres 适配器是 push:false，所以已有库（本地开发库、生产 Neon）都要显式补列。
   幂等：列已存在则跳过；三个渠道值只在为空时写入官方地址，不覆盖后台已改过的地址。
   旧的单个联系邮箱若不是三个官方地址之一（如个人邮箱），改为 info@，供结构化数据与其他模板使用。
   用法：
     本地：node scripts/migrate-contact-emails.mjs            （读取 .env.local 的 DATABASE_URI，用 .runtime 自带的 psql 执行）
     生产：node --env-file=.runtime/neon.prod.env scripts/migrate-contact-emails.mjs   （Neon 走 HTTP 驱动）
   脚本只打印更新后的地址，不打印连接串。 */
import fs from 'node:fs'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import * as neonPg from '@neondatabase/serverless'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
if (!process.env.DATABASE_URI && fs.existsSync(path.join(root, '.env.local'))) {
  for (const line of fs.readFileSync(path.join(root, '.env.local'), 'utf8').split(/\r?\n/)) {
    const match = line.match(/^([A-Z_]+)=(.*)$/)
    if (match && !process.env[match[1]]) process.env[match[1]] = match[2].replace(/^['"]|['"]$/g, '')
  }
}
const uri = process.env.DATABASE_URI
if (!uri) throw new Error('缺少 DATABASE_URI')

const OFFICIAL = {
  info: 'info@fundamentalcorp.com',
  sales: 'sales@fundamentalcorp.com',
  partners: 'partners@fundamentalcorp.com',
}

const STATEMENTS = [
  'ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS contact_email_info character varying',
  'ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS contact_email_sales character varying',
  'ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS contact_email_partners character varying',
  'ALTER TABLE _site_settings_v ADD COLUMN IF NOT EXISTS version_contact_email_info character varying',
  'ALTER TABLE _site_settings_v ADD COLUMN IF NOT EXISTS version_contact_email_sales character varying',
  'ALTER TABLE _site_settings_v ADD COLUMN IF NOT EXISTS version_contact_email_partners character varying',
  `UPDATE site_settings SET
     contact_email_info = COALESCE(NULLIF(trim(contact_email_info), ''), '${OFFICIAL.info}'),
     contact_email_sales = COALESCE(NULLIF(trim(contact_email_sales), ''), '${OFFICIAL.sales}'),
     contact_email_partners = COALESCE(NULLIF(trim(contact_email_partners), ''), '${OFFICIAL.partners}')`,
  `UPDATE site_settings SET contact_email = '${OFFICIAL.info}'
     WHERE COALESCE(trim(contact_email), '') NOT IN ('${OFFICIAL.info}', '${OFFICIAL.sales}', '${OFFICIAL.partners}')`,
  'SELECT contact_email, contact_email_info, contact_email_sales, contact_email_partners FROM site_settings',
]

if (/neon\.tech/.test(uri)) {
  const sql = neonPg.neon(uri)
  for (const statement of STATEMENTS) {
    const rows = await sql.query(statement)
    if (statement.startsWith('SELECT')) console.table(rows.rows ?? rows)
  }
  console.log('Neon site_settings：三个邮箱渠道已补列并写入。')
} else {
  const target = new URL(uri)
  const psql = path.join(root, '.runtime', 'postgres', 'pgsql', 'bin', 'psql.exe')
  const result = spawnSync(psql, [
    '-h', target.hostname, '-p', target.port || '5432', '-U', decodeURIComponent(target.username),
    '-d', target.pathname.slice(1), '-v', 'ON_ERROR_STOP=1', '-At',
  ], {
    input: STATEMENTS.join(';\n') + ';\n',
    encoding: 'utf8',
    env: { ...process.env, PGPASSWORD: decodeURIComponent(target.password) },
  })
  process.stdout.write(result.stdout || '')
  process.stderr.write(result.stderr || '')
  if (result.status !== 0) throw new Error(`psql 退出码 ${result.status}`)
  console.log('本地 site_settings：三个邮箱渠道已补列并写入。')
}
