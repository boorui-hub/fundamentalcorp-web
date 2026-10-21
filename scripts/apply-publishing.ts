import nextEnv from '@next/env'
import pg from 'pg'
nextEnv.loadEnvConfig(process.cwd())
const c=new pg.Client({connectionString:process.env.DATABASE_URI});await c.connect()
try{await c.query('BEGIN');await c.query(`CREATE TYPE "public"."enum_products_publication_status" AS ENUM('draft','published');ALTER TABLE products ADD COLUMN publication_status "enum_products_publication_status" DEFAULT 'draft' NOT NULL;ALTER TABLE products ADD COLUMN image_id integer REFERENCES media(id) ON DELETE SET NULL;ALTER TABLE products ADD COLUMN seo_title varchar;ALTER TABLE products ADD COLUMN seo_description varchar;ALTER TABLE products ADD COLUMN no_index boolean DEFAULT false;CREATE INDEX products_image_idx ON products(image_id);UPDATE products SET publication_status='published';`);await c.query('COMMIT');console.log('Publishing columns applied; existing products preserved as published')}catch(e){await c.query('ROLLBACK');throw e}finally{await c.end()}
