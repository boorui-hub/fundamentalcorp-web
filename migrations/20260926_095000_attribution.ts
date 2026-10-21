import {MigrateUpArgs,MigrateDownArgs,sql} from '@payloadcms/db-postgres'
export async function up({db}:MigrateUpArgs){await db.execute(sql`
ALTER TABLE analytics ADD COLUMN channel varchar, ADD COLUMN utm_medium varchar, ADD COLUMN utm_campaign varchar, ADD COLUMN attribution_evidence varchar, ADD COLUMN landing_path varchar;
ALTER TABLE leads ADD COLUMN channel varchar, ADD COLUMN utm_medium varchar, ADD COLUMN utm_campaign varchar, ADD COLUMN attribution_evidence varchar, ADD COLUMN landing_path varchar, ADD COLUMN acquisition_referrer varchar;
CREATE INDEX analytics_channel_idx ON analytics(channel);
CREATE INDEX leads_channel_idx ON leads(channel);
`)}
export async function down({db}:MigrateDownArgs){await db.execute(sql`
ALTER TABLE analytics DROP COLUMN channel,DROP COLUMN utm_medium,DROP COLUMN utm_campaign,DROP COLUMN attribution_evidence,DROP COLUMN landing_path;
ALTER TABLE leads DROP COLUMN channel,DROP COLUMN utm_medium,DROP COLUMN utm_campaign,DROP COLUMN attribution_evidence,DROP COLUMN landing_path,DROP COLUMN acquisition_referrer;
`)}
