import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "analytics" ADD COLUMN "ip_address" varchar;
  ALTER TABLE "analytics" ADD COLUMN "user_agent" varchar;
  ALTER TABLE "analytics" ADD COLUMN "referrer" varchar;
  CREATE INDEX "analytics_ip_address_idx" ON "analytics" USING btree ("ip_address");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP INDEX "analytics_ip_address_idx";
  ALTER TABLE "analytics" DROP COLUMN "ip_address";
  ALTER TABLE "analytics" DROP COLUMN "user_agent";
  ALTER TABLE "analytics" DROP COLUMN "referrer";`)
}
