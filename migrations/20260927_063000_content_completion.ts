import {type MigrateUpArgs,type MigrateDownArgs,sql} from '@payloadcms/db-postgres'
export async function up({db}:MigrateUpArgs){await db.execute(sql`
ALTER TYPE "public"."enum_media_purpose" ADD VALUE 'technology' BEFORE 'sceneCard';
ALTER TABLE "site_settings" ADD COLUMN "applications_description" varchar DEFAULT '把接口、负载与环境，放回真实设备中思考。';
ALTER TABLE "site_settings" ADD COLUMN "technology_heading" varchar DEFAULT '可靠，源于每一层。';
ALTER TABLE "site_settings" ADD COLUMN "technology_description" varchar DEFAULT '从精密互连到数据管理，探索存储芯片内部的协同。';
ALTER TABLE "site_settings" ADD COLUMN "process_heading" varchar DEFAULT '从一个需求，到下一步验证。';
ALTER TABLE "site_settings" ADD COLUMN "process_title1" varchar DEFAULT '明确需求';
ALTER TABLE "site_settings" ADD COLUMN "process_body1" varchar DEFAULT '主控、接口、容量与运行环境。';
ALTER TABLE "site_settings" ADD COLUMN "process_title2" varchar DEFAULT '评估产品';
ALTER TABLE "site_settings" ADD COLUMN "process_body2" varchar DEFAULT '结合参数、资料与软件支持选型。';
ALTER TABLE "site_settings" ADD COLUMN "process_title3" varchar DEFAULT '样品验证';
ALTER TABLE "site_settings" ADD COLUMN "process_body3" varchar DEFAULT '在实际系统中验证负载与可靠性。';
ALTER TABLE "site_settings" ADD COLUMN "insights_heading" varchar DEFAULT '关于存储，值得深入。';
ALTER TABLE "site_settings" ADD COLUMN "technology_poster_id" integer;
ALTER TABLE "_site_settings_v" ADD COLUMN "version_applications_description" varchar DEFAULT '把接口、负载与环境，放回真实设备中思考。';
ALTER TABLE "_site_settings_v" ADD COLUMN "version_technology_heading" varchar DEFAULT '可靠，源于每一层。';
ALTER TABLE "_site_settings_v" ADD COLUMN "version_technology_description" varchar DEFAULT '从精密互连到数据管理，探索存储芯片内部的协同。';
ALTER TABLE "_site_settings_v" ADD COLUMN "version_process_heading" varchar DEFAULT '从一个需求，到下一步验证。';
ALTER TABLE "_site_settings_v" ADD COLUMN "version_process_title1" varchar DEFAULT '明确需求';
ALTER TABLE "_site_settings_v" ADD COLUMN "version_process_body1" varchar DEFAULT '主控、接口、容量与运行环境。';
ALTER TABLE "_site_settings_v" ADD COLUMN "version_process_title2" varchar DEFAULT '评估产品';
ALTER TABLE "_site_settings_v" ADD COLUMN "version_process_body2" varchar DEFAULT '结合参数、资料与软件支持选型。';
ALTER TABLE "_site_settings_v" ADD COLUMN "version_process_title3" varchar DEFAULT '样品验证';
ALTER TABLE "_site_settings_v" ADD COLUMN "version_process_body3" varchar DEFAULT '在实际系统中验证负载与可靠性。';
ALTER TABLE "_site_settings_v" ADD COLUMN "version_insights_heading" varchar DEFAULT '关于存储，值得深入。';
ALTER TABLE "_site_settings_v" ADD COLUMN "version_technology_poster_id" integer;
ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_technology_poster_id_media_id_fk" FOREIGN KEY ("technology_poster_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "_site_settings_v" ADD CONSTRAINT "_site_settings_v_version_technology_poster_id_media_id_fk" FOREIGN KEY ("version_technology_poster_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
CREATE INDEX "site_settings_technology_poster_idx" ON "site_settings" USING btree ("technology_poster_id");
CREATE INDEX "_site_settings_v_version_version_technology_poster_idx" ON "_site_settings_v" USING btree ("version_technology_poster_id");
`)}
export async function down({db}:MigrateDownArgs){throw new Error('Business migration contains business records. Restore the verified database and file backup instead of deleting them.')}
