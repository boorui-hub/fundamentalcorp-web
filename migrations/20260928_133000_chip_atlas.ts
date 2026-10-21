import {type MigrateUpArgs,type MigrateDownArgs,sql} from '@payloadcms/db-postgres'

export const upgradeSQL=`
ALTER TYPE "enum_theme_config_active_template" ADD VALUE IF NOT EXISTS 'chip-atlas';
ALTER TYPE "enum_site_builder_template" ADD VALUE IF NOT EXISTS 'chip-atlas';
ALTER TYPE "enum__site_builder_v_version_template" ADD VALUE IF NOT EXISTS 'chip-atlas';
`
export async function up({db}:MigrateUpArgs):Promise<void>{await db.execute(sql.raw(upgradeSQL))}
// PostgreSQL enum values cannot be removed safely in place. Keep the unused value
// on rollback and restore existing selections to the previously supported template.
export async function down({db}:MigrateDownArgs):Promise<void>{await db.execute(sql`
 UPDATE "theme_config" SET "active_template"='dark-tech' WHERE "active_template"='chip-atlas';
 UPDATE "site_builder" SET "template"='dark-tech' WHERE "template"='chip-atlas';
 UPDATE "_site_builder_v" SET "version_template"='dark-tech' WHERE "version_template"='chip-atlas';
`)}
