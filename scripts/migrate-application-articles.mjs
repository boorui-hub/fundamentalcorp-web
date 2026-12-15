/* 应用场景新增文章字段（intro / faq / ctaBody / seoTitle / metaDescription）后的数据库补列脚本。
   本地开发库用 `npx tsx scripts/sync-db.ts`（PAYLOAD_PUSH=1）自动同步；生产 Neon 的 Worker 不能自动改表，
   需要显式执行这里与本地 push 结果一致的 DDL。幂等：表 / 列 / 索引 / 约束已存在则跳过。
   用法：node --env-file=.runtime/neon.prod.env scripts/migrate-application-articles.mjs   （也可指向本地库）
   脚本不打印连接串。 */
import fs from 'node:fs'
import path from 'node:path'
import * as neonPg from '@neondatabase/serverless'

if (!process.env.DATABASE_URI && fs.existsSync('.env.local')) {
  for (const line of fs.readFileSync('.env.local', 'utf8').split(/\r?\n/)) {
    const match = line.match(/^([A-Z_]+)=(.*)$/)
    if (match && !process.env[match[1]]) process.env[match[1]] = match[2].replace(/^['"]|['"]$/g, '')
  }
}
const uri = process.env.DATABASE_URI
if (!uri) throw new Error('缺少 DATABASE_URI')

/* 外键仅在父表有主键 / 唯一约束时创建（生产库的父表可能没有主键，强制创建会报 42830）。 */
const fk = (table, name, ddl, parent) => `DO $$ BEGIN IF EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='${parent}'::regclass AND contype IN ('p','u')) AND NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname='${name}') THEN ALTER TABLE ${table} ADD CONSTRAINT ${name} ${ddl}; END IF; END $$;`
const constraint = (table, name, ddl) => `DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname='${name}') THEN ALTER TABLE ${table} ADD CONSTRAINT ${name} ${ddl}; END IF; END $$;`

const STATEMENTS = [
  'ALTER TABLE applications_locales ADD COLUMN IF NOT EXISTS intro character varying, ADD COLUMN IF NOT EXISTS cta_body character varying, ADD COLUMN IF NOT EXISTS seo_title character varying, ADD COLUMN IF NOT EXISTS meta_description character varying',
  'ALTER TABLE _applications_v_locales ADD COLUMN IF NOT EXISTS version_intro character varying, ADD COLUMN IF NOT EXISTS version_cta_body character varying, ADD COLUMN IF NOT EXISTS version_seo_title character varying, ADD COLUMN IF NOT EXISTS version_meta_description character varying',
  'CREATE TABLE IF NOT EXISTS applications_faq (_order integer NOT NULL, _parent_id integer NOT NULL, id character varying NOT NULL)',
  'CREATE TABLE IF NOT EXISTS applications_faq_locales (question character varying NOT NULL, answer character varying NOT NULL, id integer NOT NULL, _locale public._locales NOT NULL, _parent_id character varying NOT NULL)',
  'CREATE SEQUENCE IF NOT EXISTS applications_faq_locales_id_seq AS integer START WITH 1 INCREMENT BY 1 NO MINVALUE NO MAXVALUE CACHE 1',
  "ALTER TABLE ONLY applications_faq_locales ALTER COLUMN id SET DEFAULT nextval('public.applications_faq_locales_id_seq'::regclass)",
  'CREATE TABLE IF NOT EXISTS _applications_v_version_faq (_order integer NOT NULL, _parent_id integer NOT NULL, id integer NOT NULL, _uuid character varying)',
  'CREATE SEQUENCE IF NOT EXISTS _applications_v_version_faq_id_seq AS integer START WITH 1 INCREMENT BY 1 NO MINVALUE NO MAXVALUE CACHE 1',
  "ALTER TABLE ONLY _applications_v_version_faq ALTER COLUMN id SET DEFAULT nextval('public._applications_v_version_faq_id_seq'::regclass)",
  'CREATE TABLE IF NOT EXISTS _applications_v_version_faq_locales (question character varying NOT NULL, answer character varying NOT NULL, id integer NOT NULL, _locale public._locales NOT NULL, _parent_id integer NOT NULL)',
  'CREATE SEQUENCE IF NOT EXISTS _applications_v_version_faq_locales_id_seq AS integer START WITH 1 INCREMENT BY 1 NO MINVALUE NO MAXVALUE CACHE 1',
  "ALTER TABLE ONLY _applications_v_version_faq_locales ALTER COLUMN id SET DEFAULT nextval('public._applications_v_version_faq_locales_id_seq'::regclass)",
  constraint('applications_faq', 'applications_faq_pkey', 'PRIMARY KEY (id)', 'applications_faq'),
  constraint('applications_faq_locales', 'applications_faq_locales_pkey', 'PRIMARY KEY (id)', 'applications_faq_locales'),
  constraint('_applications_v_version_faq', '_applications_v_version_faq_pkey', 'PRIMARY KEY (id)', '_applications_v_version_faq'),
  constraint('_applications_v_version_faq_locales', '_applications_v_version_faq_locales_pkey', 'PRIMARY KEY (id)', '_applications_v_version_faq_locales'),
  'CREATE UNIQUE INDEX IF NOT EXISTS applications_faq_locales_locale_parent_id_unique ON applications_faq_locales USING btree (_locale, _parent_id)',
  'CREATE INDEX IF NOT EXISTS applications_faq_order_idx ON applications_faq USING btree (_order)',
  'CREATE INDEX IF NOT EXISTS applications_faq_parent_id_idx ON applications_faq USING btree (_parent_id)',
  'CREATE UNIQUE INDEX IF NOT EXISTS _applications_v_version_faq_locales_locale_parent_id_unique ON _applications_v_version_faq_locales USING btree (_locale, _parent_id)',
  'CREATE INDEX IF NOT EXISTS _applications_v_version_faq_order_idx ON _applications_v_version_faq USING btree (_order)',
  'CREATE INDEX IF NOT EXISTS _applications_v_version_faq_parent_id_idx ON _applications_v_version_faq USING btree (_parent_id)',
  fk('applications_faq', 'applications_faq_parent_id_fk', 'FOREIGN KEY (_parent_id) REFERENCES applications(id) ON DELETE CASCADE', 'applications'),
  fk('applications_faq_locales', 'applications_faq_locales_parent_id_fk', 'FOREIGN KEY (_parent_id) REFERENCES applications_faq(id) ON DELETE CASCADE', 'applications_faq'),
  fk('_applications_v_version_faq', '_applications_v_version_faq_parent_id_fk', 'FOREIGN KEY (_parent_id) REFERENCES _applications_v(id) ON DELETE CASCADE', '_applications_v'),
  fk('_applications_v_version_faq_locales', '_applications_v_version_faq_locales_parent_id_fk', 'FOREIGN KEY (_parent_id) REFERENCES _applications_v_version_faq(id) ON DELETE CASCADE', '_applications_v_version_faq'),
  "SELECT table_name||': '||string_agg(column_name, ',' order by ordinal_position) AS result FROM information_schema.columns WHERE table_schema='public' AND table_name IN ('applications_faq','applications_faq_locales','_applications_v_version_faq','_applications_v_version_faq_locales') GROUP BY table_name",
  "SELECT 'applications_locales new columns: '||count(*) AS result FROM information_schema.columns WHERE table_name='applications_locales' AND column_name IN ('intro','cta_body','seo_title','meta_description')",
]

if (/neon\.tech/.test(uri)) {
  const sql = neonPg.neon(uri)
  for (const statement of STATEMENTS) {
    if (/^(CREATE TABLE|CREATE SEQUENCE|ALTER TABLE|DO \$\$|CREATE (UNIQUE )?INDEX)/.test(statement)) await sql.query(statement)
    else { const r = await sql.query(statement); console.table(Array.isArray(r) ? r : r.rows) }
  }
  console.log('Neon：应用场景文章字段的表结构已就位。')
} else {
  console.log('本地库请改用 npx tsx scripts/sync-db.ts（PAYLOAD_PUSH=1）同步。')
}
