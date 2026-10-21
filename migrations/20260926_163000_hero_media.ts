import {MigrateUpArgs,MigrateDownArgs,sql} from '@payloadcms/db-postgres'
export async function up({db}:MigrateUpArgs){await db.execute(sql`
ALTER TABLE site_settings ADD COLUMN hero_video_u_r_l varchar;
ALTER TABLE site_settings ADD COLUMN hero_poster_id integer REFERENCES media(id) ON DELETE SET NULL;
CREATE INDEX site_settings_hero_poster_idx ON site_settings(hero_poster_id);
`)}
export async function down({db}:MigrateDownArgs){await db.execute(sql`
ALTER TABLE site_settings DROP COLUMN hero_video_u_r_l,DROP COLUMN hero_poster_id;
`)}
