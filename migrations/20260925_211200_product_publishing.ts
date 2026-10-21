import {MigrateUpArgs,MigrateDownArgs,sql} from '@payloadcms/db-postgres'
export async function up({db}:MigrateUpArgs){await db.execute(sql`
CREATE TYPE "public"."enum_products_publication_status" AS ENUM('draft','published');
ALTER TABLE products ADD COLUMN publication_status "enum_products_publication_status" DEFAULT 'draft' NOT NULL;
ALTER TABLE products ADD COLUMN image_id integer REFERENCES media(id) ON DELETE SET NULL;
ALTER TABLE products ADD COLUMN seo_title varchar;
ALTER TABLE products ADD COLUMN seo_description varchar;
ALTER TABLE products ADD COLUMN no_index boolean DEFAULT false;
CREATE INDEX products_image_idx ON products(image_id);
UPDATE products SET publication_status='published';
`)}
export async function down({db}:MigrateDownArgs){await db.execute(sql`ALTER TABLE products DROP COLUMN publication_status,DROP COLUMN image_id,DROP COLUMN seo_title,DROP COLUMN seo_description,DROP COLUMN no_index;DROP TYPE "public"."enum_products_publication_status";`)}
