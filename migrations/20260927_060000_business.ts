import {type MigrateUpArgs,type MigrateDownArgs,sql} from '@payloadcms/db-postgres'
export async function up({db}:MigrateUpArgs){await db.execute(sql`
DO $$ BEGIN
 IF EXISTS (SELECT 1 FROM pg_type WHERE typname='enum_products_publication_status') AND NOT EXISTS (SELECT 1 FROM pg_type WHERE typname='publication_status') THEN
  ALTER TYPE "public"."enum_products_publication_status" RENAME TO "publication_status";
 END IF;
END $$;
CREATE TYPE "public"."enum_products_record_type" AS ENUM('overview', 'model');
CREATE TYPE "public"."enum_products_lifecycle" AS ENUM('development', 'sampling', 'production', 'nrnd', 'eol');
CREATE TYPE "public"."enum__products_v_version_applications" AS ENUM('automotive', 'industrial', 'security', 'medical', 'consumer');
CREATE TYPE "public"."enum__products_v_version_record_type" AS ENUM('overview', 'model');
CREATE TYPE "public"."enum__products_v_version_lifecycle" AS ENUM('development', 'sampling', 'production', 'nrnd', 'eol');
CREATE TYPE "public"."enum__products_v_version_category" AS ENUM('eMMC', 'UFS', 'SPI NAND');
CREATE TYPE "public"."enum_series_publication_status" AS ENUM('draft', 'published');
CREATE TYPE "public"."enum_series_category" AS ENUM('eMMC', 'UFS', 'SPI NAND');
CREATE TYPE "public"."enum__series_v_version_publication_status" AS ENUM('draft', 'published');
CREATE TYPE "public"."enum__series_v_version_category" AS ENUM('eMMC', 'UFS', 'SPI NAND');
CREATE TYPE "public"."enum_media_purpose" AS ENUM('legacy', 'heroDesktop', 'heroMobile', 'product', 'sceneCard', 'sceneHero', 'news', 'company', 'social');
CREATE TYPE "public"."enum_documents_publication_status" AS ENUM('draft', 'published');
CREATE TYPE "public"."enum_documents_distribution" AS ENUM('public', 'request');
CREATE TYPE "public"."enum__documents_v_version_publication_status" AS ENUM('draft', 'published');
CREATE TYPE "public"."enum__documents_v_version_distribution" AS ENUM('public', 'request');
CREATE TYPE "public"."enum_document_requests_status" AS ENUM('pending', 'approved', 'rejected');
CREATE TYPE "public"."enum_news_publication_status" AS ENUM('draft', 'published');
CREATE TYPE "public"."enum__news_v_version_publication_status" AS ENUM('draft', 'published');
CREATE TYPE "public"."enum__news_v_version_category" AS ENUM('技术洞察', '公司动态', '应用笔记');
CREATE TYPE "public"."enum_applications_publication_status" AS ENUM('draft', 'published');
CREATE TYPE "public"."enum_applications_industry" AS ENUM('automotive', 'industrial', 'security', 'medical', 'consumer');
CREATE TYPE "public"."enum__applications_v_version_publication_status" AS ENUM('draft', 'published');
CREATE TYPE "public"."enum__applications_v_version_industry" AS ENUM('automotive', 'industrial', 'security', 'medical', 'consumer');
CREATE TYPE "public"."enum_quotes_currency" AS ENUM('CNY', 'USD', 'EUR');
CREATE TYPE "public"."enum_quotes_status" AS ENUM('draft', 'sent', 'accepted', 'rejected', 'expired');
CREATE TYPE "public"."enum__quotes_v_version_currency" AS ENUM('CNY', 'USD', 'EUR');
CREATE TYPE "public"."enum__quotes_v_version_status" AS ENUM('draft', 'sent', 'accepted', 'rejected', 'expired');
CREATE TYPE "public"."enum_samples_status" AS ENUM('preparing', 'shipped', 'received', 'passed', 'failed', 'cancelled');
CREATE TYPE "public"."enum_orders_currency" AS ENUM('CNY', 'USD', 'EUR');
CREATE TYPE "public"."enum_orders_status" AS ENUM('draft', 'confirmed', 'fulfilling', 'completed', 'cancelled');
CREATE TYPE "public"."enum__orders_v_version_currency" AS ENUM('CNY', 'USD', 'EUR');
CREATE TYPE "public"."enum__orders_v_version_status" AS ENUM('draft', 'confirmed', 'fulfilling', 'completed', 'cancelled');
CREATE TYPE "public"."enum_payments_currency" AS ENUM('CNY', 'USD', 'EUR');
CREATE TYPE "public"."enum_payments_status" AS ENUM('pending', 'confirmed', 'void');
CREATE TYPE "public"."enum_follow_ups_status" AS ENUM('open', 'done', 'cancelled');
CREATE TYPE "public"."enum_expenses_currency" AS ENUM('CNY', 'USD', 'EUR');
ALTER TYPE "public"."enum_users_role" ADD VALUE 'manager';
ALTER TYPE "public"."enum_users_role" ADD VALUE 'editor';
CREATE TABLE "teams" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar NOT NULL,
	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
);

CREATE TABLE "products_rels" (
	"id" serial PRIMARY KEY NOT NULL,
	"order" integer,
	"parent_id" integer NOT NULL,
	"path" varchar NOT NULL,
	"applications_id" integer
);

CREATE TABLE "_products_v_version_applications" (
	"order" integer NOT NULL,
	"parent_id" integer NOT NULL,
	"value" "enum__products_v_version_applications",
	"id" serial PRIMARY KEY NOT NULL
);

CREATE TABLE "_products_v" (
	"id" serial PRIMARY KEY NOT NULL,
	"parent_id" integer,
	"version_record_type" "enum__products_v_version_record_type" DEFAULT 'model',
	"version_model_number" varchar,
	"version_series_id" integer,
	"version_lifecycle" "enum__products_v_version_lifecycle" DEFAULT 'development',
	"version_specifications_confirmed" boolean DEFAULT false,
	"version_publication_status" "publication_status" DEFAULT 'draft' NOT NULL,
	"version_image_id" integer,
	"version_seo_title" varchar,
	"version_seo_description" varchar,
	"version_no_index" boolean DEFAULT false,
	"version_name" varchar NOT NULL,
	"version_slug" varchar NOT NULL,
	"version_category" "enum__products_v_version_category" NOT NULL,
	"version_tagline" varchar,
	"version_description" varchar,
	"version_capacity" varchar,
	"version_interface" varchar,
	"version_temperature" varchar,
	"version_package" varchar,
	"version_is_sample" boolean DEFAULT true,
	"version_updated_at" timestamp(3) with time zone,
	"version_created_at" timestamp(3) with time zone,
	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
);

CREATE TABLE "_products_v_rels" (
	"id" serial PRIMARY KEY NOT NULL,
	"order" integer,
	"parent_id" integer NOT NULL,
	"path" varchar NOT NULL,
	"applications_id" integer
);

CREATE TABLE "series" (
	"id" serial PRIMARY KEY NOT NULL,
	"publication_status" "enum_series_publication_status" DEFAULT 'draft' NOT NULL,
	"name" varchar NOT NULL,
	"slug" varchar NOT NULL,
	"category" "enum_series_category" NOT NULL,
	"description" varchar,
	"image_id" integer,
	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
);

CREATE TABLE "_series_v" (
	"id" serial PRIMARY KEY NOT NULL,
	"parent_id" integer,
	"version_publication_status" "enum__series_v_version_publication_status" DEFAULT 'draft' NOT NULL,
	"version_name" varchar NOT NULL,
	"version_slug" varchar NOT NULL,
	"version_category" "enum__series_v_version_category" NOT NULL,
	"version_description" varchar,
	"version_image_id" integer,
	"version_updated_at" timestamp(3) with time zone,
	"version_created_at" timestamp(3) with time zone,
	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
);

CREATE TABLE "videos" (
	"id" serial PRIMARY KEY NOT NULL,
	"title" varchar NOT NULL,
	"copyright" varchar NOT NULL,
	"transcript" varchar,
	"captions" varchar,
	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
	"url" varchar,
	"thumbnail_u_r_l" varchar,
	"filename" varchar,
	"mime_type" varchar,
	"filesize" numeric,
	"width" numeric,
	"height" numeric,
	"focal_x" numeric,
	"focal_y" numeric
);

CREATE TABLE "documents" (
	"id" serial PRIMARY KEY NOT NULL,
	"publication_status" "enum_documents_publication_status" DEFAULT 'draft' NOT NULL,
	"title" varchar NOT NULL,
	"version" varchar NOT NULL,
	"released_at" timestamp(3) with time zone NOT NULL,
	"distribution" "enum_documents_distribution" DEFAULT 'request' NOT NULL,
	"summary" varchar,
	"change_log" varchar,
	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
	"url" varchar,
	"thumbnail_u_r_l" varchar,
	"filename" varchar,
	"mime_type" varchar,
	"filesize" numeric,
	"width" numeric,
	"height" numeric,
	"focal_x" numeric,
	"focal_y" numeric
);

CREATE TABLE "documents_rels" (
	"id" serial PRIMARY KEY NOT NULL,
	"order" integer,
	"parent_id" integer NOT NULL,
	"path" varchar NOT NULL,
	"products_id" integer
);

CREATE TABLE "_documents_v" (
	"id" serial PRIMARY KEY NOT NULL,
	"parent_id" integer,
	"version_publication_status" "enum__documents_v_version_publication_status" DEFAULT 'draft' NOT NULL,
	"version_title" varchar NOT NULL,
	"version_version" varchar NOT NULL,
	"version_released_at" timestamp(3) with time zone NOT NULL,
	"version_distribution" "enum__documents_v_version_distribution" DEFAULT 'request' NOT NULL,
	"version_summary" varchar,
	"version_change_log" varchar,
	"version_updated_at" timestamp(3) with time zone,
	"version_created_at" timestamp(3) with time zone,
	"version_url" varchar,
	"version_thumbnail_u_r_l" varchar,
	"version_filename" varchar,
	"version_mime_type" varchar,
	"version_filesize" numeric,
	"version_width" numeric,
	"version_height" numeric,
	"version_focal_x" numeric,
	"version_focal_y" numeric,
	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
);

CREATE TABLE "_documents_v_rels" (
	"id" serial PRIMARY KEY NOT NULL,
	"order" integer,
	"parent_id" integer NOT NULL,
	"path" varchar NOT NULL,
	"products_id" integer
);

CREATE TABLE "document_requests" (
	"id" serial PRIMARY KEY NOT NULL,
	"lead_id" integer NOT NULL,
	"document_id" integer NOT NULL,
	"submission_id" varchar NOT NULL,
	"status" "enum_document_requests_status" DEFAULT 'pending' NOT NULL,
	"note" varchar,
	"token" varchar,
	"download_link" varchar,
	"expires_at" timestamp(3) with time zone,
	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
);

CREATE TABLE "_news_v" (
	"id" serial PRIMARY KEY NOT NULL,
	"parent_id" integer,
	"version_publication_status" "enum__news_v_version_publication_status" DEFAULT 'draft' NOT NULL,
	"version_title" varchar NOT NULL,
	"version_slug" varchar NOT NULL,
	"version_category" "enum__news_v_version_category",
	"version_summary" varchar,
	"version_content" jsonb,
	"version_image_id" integer,
	"version_published_at" timestamp(3) with time zone,
	"version_is_sample" boolean DEFAULT true,
	"version_updated_at" timestamp(3) with time zone,
	"version_created_at" timestamp(3) with time zone,
	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
);

CREATE TABLE "applications_needs" (
	"_order" integer NOT NULL,
	"_parent_id" integer NOT NULL,
	"id" varchar PRIMARY KEY NOT NULL,
	"title" varchar NOT NULL,
	"description" varchar NOT NULL
);

CREATE TABLE "_applications_v_version_needs" (
	"_order" integer NOT NULL,
	"_parent_id" integer NOT NULL,
	"id" serial PRIMARY KEY NOT NULL,
	"title" varchar NOT NULL,
	"description" varchar NOT NULL,
	"_uuid" varchar
);

CREATE TABLE "_applications_v" (
	"id" serial PRIMARY KEY NOT NULL,
	"parent_id" integer,
	"version_publication_status" "enum__applications_v_version_publication_status" DEFAULT 'draft' NOT NULL,
	"version_industry" "enum__applications_v_version_industry",
	"version_sort_order" numeric DEFAULT 0,
	"version_featured" boolean DEFAULT true,
	"version_eyebrow" varchar,
	"version_headline" varchar,
	"version_fallback_image" varchar,
	"version_title" varchar NOT NULL,
	"version_slug" varchar NOT NULL,
	"version_description" varchar,
	"version_image_id" integer,
	"version_hero_image_id" integer,
	"version_updated_at" timestamp(3) with time zone,
	"version_created_at" timestamp(3) with time zone,
	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
);

CREATE TABLE "quotes_items" (
	"_order" integer NOT NULL,
	"_parent_id" integer NOT NULL,
	"id" varchar PRIMARY KEY NOT NULL,
	"product_id" integer,
	"description" varchar NOT NULL,
	"quantity" numeric NOT NULL,
	"unit_price_cents" numeric NOT NULL
);

CREATE TABLE "quotes" (
	"id" serial PRIMARY KEY NOT NULL,
	"number" varchar NOT NULL,
	"lead_id" integer NOT NULL,
	"currency" "enum_quotes_currency" DEFAULT 'CNY' NOT NULL,
	"total_cents" numeric,
	"terms" varchar,
	"status" "enum_quotes_status" DEFAULT 'draft' NOT NULL,
	"valid_until" timestamp(3) with time zone NOT NULL,
	"attachment_id" integer,
	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
);

CREATE TABLE "_quotes_v_version_items" (
	"_order" integer NOT NULL,
	"_parent_id" integer NOT NULL,
	"id" serial PRIMARY KEY NOT NULL,
	"product_id" integer,
	"description" varchar NOT NULL,
	"quantity" numeric NOT NULL,
	"unit_price_cents" numeric NOT NULL,
	"_uuid" varchar
);

CREATE TABLE "_quotes_v" (
	"id" serial PRIMARY KEY NOT NULL,
	"parent_id" integer,
	"version_number" varchar NOT NULL,
	"version_lead_id" integer NOT NULL,
	"version_currency" "enum__quotes_v_version_currency" DEFAULT 'CNY' NOT NULL,
	"version_total_cents" numeric,
	"version_terms" varchar,
	"version_status" "enum__quotes_v_version_status" DEFAULT 'draft' NOT NULL,
	"version_valid_until" timestamp(3) with time zone NOT NULL,
	"version_attachment_id" integer,
	"version_updated_at" timestamp(3) with time zone,
	"version_created_at" timestamp(3) with time zone,
	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
);

CREATE TABLE "samples" (
	"id" serial PRIMARY KEY NOT NULL,
	"number" varchar NOT NULL,
	"lead_id" integer NOT NULL,
	"product_id" integer NOT NULL,
	"quantity" numeric NOT NULL,
	"status" "enum_samples_status" DEFAULT 'preparing' NOT NULL,
	"recipient" varchar NOT NULL,
	"carrier" varchar,
	"tracking_number" varchar,
	"shipped_at" timestamp(3) with time zone,
	"feedback" varchar,
	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
);

CREATE TABLE "orders_items" (
	"_order" integer NOT NULL,
	"_parent_id" integer NOT NULL,
	"id" varchar PRIMARY KEY NOT NULL,
	"product_id" integer,
	"description" varchar NOT NULL,
	"quantity" numeric NOT NULL,
	"unit_price_cents" numeric NOT NULL
);

CREATE TABLE "orders" (
	"id" serial PRIMARY KEY NOT NULL,
	"number" varchar NOT NULL,
	"lead_id" integer NOT NULL,
	"currency" "enum_orders_currency" DEFAULT 'CNY' NOT NULL,
	"total_cents" numeric,
	"terms" varchar,
	"quote_id" integer,
	"status" "enum_orders_status" DEFAULT 'draft' NOT NULL,
	"signed_at" timestamp(3) with time zone,
	"due_at" timestamp(3) with time zone,
	"contract_id" integer,
	"campaign_id" integer,
	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
);

CREATE TABLE "_orders_v_version_items" (
	"_order" integer NOT NULL,
	"_parent_id" integer NOT NULL,
	"id" serial PRIMARY KEY NOT NULL,
	"product_id" integer,
	"description" varchar NOT NULL,
	"quantity" numeric NOT NULL,
	"unit_price_cents" numeric NOT NULL,
	"_uuid" varchar
);

CREATE TABLE "_orders_v" (
	"id" serial PRIMARY KEY NOT NULL,
	"parent_id" integer,
	"version_number" varchar NOT NULL,
	"version_lead_id" integer NOT NULL,
	"version_currency" "enum__orders_v_version_currency" DEFAULT 'CNY' NOT NULL,
	"version_total_cents" numeric,
	"version_terms" varchar,
	"version_quote_id" integer,
	"version_status" "enum__orders_v_version_status" DEFAULT 'draft' NOT NULL,
	"version_signed_at" timestamp(3) with time zone,
	"version_due_at" timestamp(3) with time zone,
	"version_contract_id" integer,
	"version_campaign_id" integer,
	"version_updated_at" timestamp(3) with time zone,
	"version_created_at" timestamp(3) with time zone,
	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
);

CREATE TABLE "payments" (
	"id" serial PRIMARY KEY NOT NULL,
	"number" varchar NOT NULL,
	"order_id" integer NOT NULL,
	"lead_id" integer NOT NULL,
	"currency" "enum_payments_currency" DEFAULT 'CNY' NOT NULL,
	"amount_cents" numeric NOT NULL,
	"received_at" timestamp(3) with time zone NOT NULL,
	"reference" varchar NOT NULL,
	"status" "enum_payments_status" DEFAULT 'pending' NOT NULL,
	"note" varchar,
	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
);

CREATE TABLE "follow_ups" (
	"id" serial PRIMARY KEY NOT NULL,
	"title" varchar NOT NULL,
	"lead_id" integer NOT NULL,
	"due_at" timestamp(3) with time zone NOT NULL,
	"status" "enum_follow_ups_status" DEFAULT 'open' NOT NULL,
	"note" varchar,
	"completed_at" timestamp(3) with time zone,
	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
);

CREATE TABLE "campaigns" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar NOT NULL,
	"code" varchar NOT NULL,
	"source" varchar,
	"starts_at" timestamp(3) with time zone,
	"ends_at" timestamp(3) with time zone,
	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
);

CREATE TABLE "expenses" (
	"id" serial PRIMARY KEY NOT NULL,
	"campaign_id" integer NOT NULL,
	"currency" "enum_expenses_currency" DEFAULT 'CNY' NOT NULL,
	"amount_cents" numeric NOT NULL,
	"spent_at" timestamp(3) with time zone NOT NULL,
	"reference" varchar NOT NULL,
	"note" varchar,
	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
);

CREATE TABLE "business_files" (
	"id" serial PRIMARY KEY NOT NULL,
	"title" varchar NOT NULL,
	"lead_id" integer NOT NULL,
	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
	"url" varchar,
	"thumbnail_u_r_l" varchar,
	"filename" varchar,
	"mime_type" varchar,
	"filesize" numeric,
	"width" numeric,
	"height" numeric,
	"focal_x" numeric,
	"focal_y" numeric
);

CREATE TABLE "_site_settings_v" (
	"id" serial PRIMARY KEY NOT NULL,
	"version_hero_title_line1" varchar DEFAULT '方寸之间，',
	"version_hero_title_line2" varchar DEFAULT '承载无限可能。',
	"version_hero_description" varchar DEFAULT '让每一次启动、每一份数据，连接设备的下一种可能。',
	"version_products_heading" varchar DEFAULT '为不同的设备，找到合适的存储。',
	"version_applications_heading" varchar DEFAULT '面向真实世界的每一种需求。',
	"version_cta_heading" varchar DEFAULT '您的下一款设备，从这里开始。',
	"version_about_title" varchar DEFAULT '专注方寸，连接更大的可能。',
	"version_about_description" varchar,
	"version_about_verified" boolean DEFAULT false,
	"version_about_image_id" integer,
	"version_social_image_id" integer,
	"version_hero_mobile_poster_id" integer,
	"version_hero_video_id" integer,
	"version_brand_name" varchar DEFAULT '芯存科技',
	"version_tagline" varchar DEFAULT '以可靠存储，连接无限可能。',
	"version_contact_email" varchar,
	"version_phone" varchar,
	"version_address" varchar,
	"version_hero_video_u_r_l" varchar,
	"version_hero_poster_id" integer,
	"version_updated_at" timestamp(3) with time zone,
	"version_created_at" timestamp(3) with time zone,
	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
);

ALTER TABLE "users" ADD COLUMN "team_id" integer;
ALTER TABLE "leads" ADD COLUMN "team_id" integer;
ALTER TABLE "leads" ADD COLUMN "scenario_id" integer;
ALTER TABLE "leads" ADD COLUMN "requested_product_id" integer;
ALTER TABLE "products" ADD COLUMN "record_type" "enum_products_record_type" DEFAULT 'model';
ALTER TABLE "products" ADD COLUMN "model_number" varchar;
ALTER TABLE "products" ADD COLUMN "series_id" integer;
ALTER TABLE "products" ADD COLUMN "lifecycle" "enum_products_lifecycle" DEFAULT 'development';
ALTER TABLE "products" ADD COLUMN "specifications_confirmed" boolean DEFAULT false;
ALTER TABLE "media" ADD COLUMN "purpose" "enum_media_purpose" DEFAULT 'legacy';
ALTER TABLE "media" ADD COLUMN "copyright" varchar;
ALTER TABLE "media" ADD COLUMN "credit" varchar;
ALTER TABLE "news" ADD COLUMN "publication_status" "enum_news_publication_status" DEFAULT 'draft' NOT NULL;
ALTER TABLE "applications" ADD COLUMN "publication_status" "enum_applications_publication_status" DEFAULT 'draft' NOT NULL;
ALTER TABLE "applications" ADD COLUMN "industry" "enum_applications_industry";
ALTER TABLE "applications" ADD COLUMN "sort_order" numeric DEFAULT 0;
ALTER TABLE "applications" ADD COLUMN "featured" boolean DEFAULT true;
ALTER TABLE "applications" ADD COLUMN "eyebrow" varchar;
ALTER TABLE "applications" ADD COLUMN "headline" varchar;
ALTER TABLE "applications" ADD COLUMN "fallback_image" varchar;
ALTER TABLE "applications" ADD COLUMN "hero_image_id" integer;
ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "teams_id" integer;
ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "series_id" integer;
ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "videos_id" integer;
ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "documents_id" integer;
ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "document_requests_id" integer;
ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "quotes_id" integer;
ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "samples_id" integer;
ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "orders_id" integer;
ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "payments_id" integer;
ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "follow_ups_id" integer;
ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "campaigns_id" integer;
ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "expenses_id" integer;
ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "business_files_id" integer;
ALTER TABLE "site_settings" ADD COLUMN "hero_title_line1" varchar DEFAULT '方寸之间，';
ALTER TABLE "site_settings" ADD COLUMN "hero_title_line2" varchar DEFAULT '承载无限可能。';
ALTER TABLE "site_settings" ADD COLUMN "hero_description" varchar DEFAULT '让每一次启动、每一份数据，连接设备的下一种可能。';
ALTER TABLE "site_settings" ADD COLUMN "products_heading" varchar DEFAULT '为不同的设备，找到合适的存储。';
ALTER TABLE "site_settings" ADD COLUMN "applications_heading" varchar DEFAULT '面向真实世界的每一种需求。';
ALTER TABLE "site_settings" ADD COLUMN "cta_heading" varchar DEFAULT '您的下一款设备，从这里开始。';
ALTER TABLE "site_settings" ADD COLUMN "about_title" varchar DEFAULT '专注方寸，连接更大的可能。';
ALTER TABLE "site_settings" ADD COLUMN "about_description" varchar;
ALTER TABLE "site_settings" ADD COLUMN "about_verified" boolean DEFAULT false;
ALTER TABLE "site_settings" ADD COLUMN "about_image_id" integer;
ALTER TABLE "site_settings" ADD COLUMN "social_image_id" integer;
ALTER TABLE "site_settings" ADD COLUMN "hero_mobile_poster_id" integer;
ALTER TABLE "site_settings" ADD COLUMN "hero_video_id" integer;
ALTER TABLE "products_rels" ADD CONSTRAINT "products_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "products_rels" ADD CONSTRAINT "products_rels_applications_fk" FOREIGN KEY ("applications_id") REFERENCES "public"."applications"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "_products_v_version_applications" ADD CONSTRAINT "_products_v_version_applications_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_products_v"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "_products_v" ADD CONSTRAINT "_products_v_parent_id_products_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "_products_v" ADD CONSTRAINT "_products_v_version_series_id_series_id_fk" FOREIGN KEY ("version_series_id") REFERENCES "public"."series"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "_products_v" ADD CONSTRAINT "_products_v_version_image_id_media_id_fk" FOREIGN KEY ("version_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "_products_v_rels" ADD CONSTRAINT "_products_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_products_v"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "_products_v_rels" ADD CONSTRAINT "_products_v_rels_applications_fk" FOREIGN KEY ("applications_id") REFERENCES "public"."applications"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "series" ADD CONSTRAINT "series_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "_series_v" ADD CONSTRAINT "_series_v_parent_id_series_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."series"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "_series_v" ADD CONSTRAINT "_series_v_version_image_id_media_id_fk" FOREIGN KEY ("version_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "documents_rels" ADD CONSTRAINT "documents_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."documents"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "documents_rels" ADD CONSTRAINT "documents_rels_products_fk" FOREIGN KEY ("products_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "_documents_v" ADD CONSTRAINT "_documents_v_parent_id_documents_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."documents"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "_documents_v_rels" ADD CONSTRAINT "_documents_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_documents_v"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "_documents_v_rels" ADD CONSTRAINT "_documents_v_rels_products_fk" FOREIGN KEY ("products_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "document_requests" ADD CONSTRAINT "document_requests_lead_id_leads_id_fk" FOREIGN KEY ("lead_id") REFERENCES "public"."leads"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "document_requests" ADD CONSTRAINT "document_requests_document_id_documents_id_fk" FOREIGN KEY ("document_id") REFERENCES "public"."documents"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "_news_v" ADD CONSTRAINT "_news_v_parent_id_news_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."news"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "_news_v" ADD CONSTRAINT "_news_v_version_image_id_media_id_fk" FOREIGN KEY ("version_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "applications_needs" ADD CONSTRAINT "applications_needs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."applications"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "_applications_v_version_needs" ADD CONSTRAINT "_applications_v_version_needs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_applications_v"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "_applications_v" ADD CONSTRAINT "_applications_v_parent_id_applications_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."applications"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "_applications_v" ADD CONSTRAINT "_applications_v_version_image_id_media_id_fk" FOREIGN KEY ("version_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "_applications_v" ADD CONSTRAINT "_applications_v_version_hero_image_id_media_id_fk" FOREIGN KEY ("version_hero_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "quotes_items" ADD CONSTRAINT "quotes_items_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "quotes_items" ADD CONSTRAINT "quotes_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."quotes"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "quotes" ADD CONSTRAINT "quotes_lead_id_leads_id_fk" FOREIGN KEY ("lead_id") REFERENCES "public"."leads"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "quotes" ADD CONSTRAINT "quotes_attachment_id_business_files_id_fk" FOREIGN KEY ("attachment_id") REFERENCES "public"."business_files"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "_quotes_v_version_items" ADD CONSTRAINT "_quotes_v_version_items_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "_quotes_v_version_items" ADD CONSTRAINT "_quotes_v_version_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_quotes_v"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "_quotes_v" ADD CONSTRAINT "_quotes_v_parent_id_quotes_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."quotes"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "_quotes_v" ADD CONSTRAINT "_quotes_v_version_lead_id_leads_id_fk" FOREIGN KEY ("version_lead_id") REFERENCES "public"."leads"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "_quotes_v" ADD CONSTRAINT "_quotes_v_version_attachment_id_business_files_id_fk" FOREIGN KEY ("version_attachment_id") REFERENCES "public"."business_files"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "samples" ADD CONSTRAINT "samples_lead_id_leads_id_fk" FOREIGN KEY ("lead_id") REFERENCES "public"."leads"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "samples" ADD CONSTRAINT "samples_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "orders_items" ADD CONSTRAINT "orders_items_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "orders_items" ADD CONSTRAINT "orders_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."orders"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "orders" ADD CONSTRAINT "orders_lead_id_leads_id_fk" FOREIGN KEY ("lead_id") REFERENCES "public"."leads"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "orders" ADD CONSTRAINT "orders_quote_id_quotes_id_fk" FOREIGN KEY ("quote_id") REFERENCES "public"."quotes"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "orders" ADD CONSTRAINT "orders_contract_id_business_files_id_fk" FOREIGN KEY ("contract_id") REFERENCES "public"."business_files"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "orders" ADD CONSTRAINT "orders_campaign_id_campaigns_id_fk" FOREIGN KEY ("campaign_id") REFERENCES "public"."campaigns"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "_orders_v_version_items" ADD CONSTRAINT "_orders_v_version_items_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "_orders_v_version_items" ADD CONSTRAINT "_orders_v_version_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_orders_v"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "_orders_v" ADD CONSTRAINT "_orders_v_parent_id_orders_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."orders"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "_orders_v" ADD CONSTRAINT "_orders_v_version_lead_id_leads_id_fk" FOREIGN KEY ("version_lead_id") REFERENCES "public"."leads"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "_orders_v" ADD CONSTRAINT "_orders_v_version_quote_id_quotes_id_fk" FOREIGN KEY ("version_quote_id") REFERENCES "public"."quotes"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "_orders_v" ADD CONSTRAINT "_orders_v_version_contract_id_business_files_id_fk" FOREIGN KEY ("version_contract_id") REFERENCES "public"."business_files"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "_orders_v" ADD CONSTRAINT "_orders_v_version_campaign_id_campaigns_id_fk" FOREIGN KEY ("version_campaign_id") REFERENCES "public"."campaigns"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "payments" ADD CONSTRAINT "payments_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "payments" ADD CONSTRAINT "payments_lead_id_leads_id_fk" FOREIGN KEY ("lead_id") REFERENCES "public"."leads"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "follow_ups" ADD CONSTRAINT "follow_ups_lead_id_leads_id_fk" FOREIGN KEY ("lead_id") REFERENCES "public"."leads"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "expenses" ADD CONSTRAINT "expenses_campaign_id_campaigns_id_fk" FOREIGN KEY ("campaign_id") REFERENCES "public"."campaigns"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "business_files" ADD CONSTRAINT "business_files_lead_id_leads_id_fk" FOREIGN KEY ("lead_id") REFERENCES "public"."leads"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "_site_settings_v" ADD CONSTRAINT "_site_settings_v_version_about_image_id_media_id_fk" FOREIGN KEY ("version_about_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "_site_settings_v" ADD CONSTRAINT "_site_settings_v_version_social_image_id_media_id_fk" FOREIGN KEY ("version_social_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "_site_settings_v" ADD CONSTRAINT "_site_settings_v_version_hero_mobile_poster_id_media_id_fk" FOREIGN KEY ("version_hero_mobile_poster_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "_site_settings_v" ADD CONSTRAINT "_site_settings_v_version_hero_video_id_videos_id_fk" FOREIGN KEY ("version_hero_video_id") REFERENCES "public"."videos"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "_site_settings_v" ADD CONSTRAINT "_site_settings_v_version_hero_poster_id_media_id_fk" FOREIGN KEY ("version_hero_poster_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
CREATE UNIQUE INDEX "teams_name_idx" ON "teams" USING btree ("name");
CREATE INDEX "teams_updated_at_idx" ON "teams" USING btree ("updated_at");
CREATE INDEX "teams_created_at_idx" ON "teams" USING btree ("created_at");
CREATE INDEX "products_rels_order_idx" ON "products_rels" USING btree ("order");
CREATE INDEX "products_rels_parent_idx" ON "products_rels" USING btree ("parent_id");
CREATE INDEX "products_rels_path_idx" ON "products_rels" USING btree ("path");
CREATE INDEX "products_rels_applications_id_idx" ON "products_rels" USING btree ("applications_id");
CREATE INDEX "_products_v_version_applications_order_idx" ON "_products_v_version_applications" USING btree ("order");
CREATE INDEX "_products_v_version_applications_parent_idx" ON "_products_v_version_applications" USING btree ("parent_id");
CREATE INDEX "_products_v_parent_idx" ON "_products_v" USING btree ("parent_id");
CREATE INDEX "_products_v_version_version_model_number_idx" ON "_products_v" USING btree ("version_model_number");
CREATE INDEX "_products_v_version_version_series_idx" ON "_products_v" USING btree ("version_series_id");
CREATE INDEX "_products_v_version_version_image_idx" ON "_products_v" USING btree ("version_image_id");
CREATE INDEX "_products_v_version_version_slug_idx" ON "_products_v" USING btree ("version_slug");
CREATE INDEX "_products_v_version_version_updated_at_idx" ON "_products_v" USING btree ("version_updated_at");
CREATE INDEX "_products_v_version_version_created_at_idx" ON "_products_v" USING btree ("version_created_at");
CREATE INDEX "_products_v_created_at_idx" ON "_products_v" USING btree ("created_at");
CREATE INDEX "_products_v_updated_at_idx" ON "_products_v" USING btree ("updated_at");
CREATE INDEX "_products_v_rels_order_idx" ON "_products_v_rels" USING btree ("order");
CREATE INDEX "_products_v_rels_parent_idx" ON "_products_v_rels" USING btree ("parent_id");
CREATE INDEX "_products_v_rels_path_idx" ON "_products_v_rels" USING btree ("path");
CREATE INDEX "_products_v_rels_applications_id_idx" ON "_products_v_rels" USING btree ("applications_id");
CREATE INDEX "series_publication_status_idx" ON "series" USING btree ("publication_status");
CREATE UNIQUE INDEX "series_slug_idx" ON "series" USING btree ("slug");
CREATE INDEX "series_image_idx" ON "series" USING btree ("image_id");
CREATE INDEX "series_updated_at_idx" ON "series" USING btree ("updated_at");
CREATE INDEX "series_created_at_idx" ON "series" USING btree ("created_at");
CREATE INDEX "_series_v_parent_idx" ON "_series_v" USING btree ("parent_id");
CREATE INDEX "_series_v_version_version_publication_status_idx" ON "_series_v" USING btree ("version_publication_status");
CREATE INDEX "_series_v_version_version_slug_idx" ON "_series_v" USING btree ("version_slug");
CREATE INDEX "_series_v_version_version_image_idx" ON "_series_v" USING btree ("version_image_id");
CREATE INDEX "_series_v_version_version_updated_at_idx" ON "_series_v" USING btree ("version_updated_at");
CREATE INDEX "_series_v_version_version_created_at_idx" ON "_series_v" USING btree ("version_created_at");
CREATE INDEX "_series_v_created_at_idx" ON "_series_v" USING btree ("created_at");
CREATE INDEX "_series_v_updated_at_idx" ON "_series_v" USING btree ("updated_at");
CREATE INDEX "videos_updated_at_idx" ON "videos" USING btree ("updated_at");
CREATE INDEX "videos_created_at_idx" ON "videos" USING btree ("created_at");
CREATE UNIQUE INDEX "videos_filename_idx" ON "videos" USING btree ("filename");
CREATE INDEX "documents_publication_status_idx" ON "documents" USING btree ("publication_status");
CREATE INDEX "documents_updated_at_idx" ON "documents" USING btree ("updated_at");
CREATE INDEX "documents_created_at_idx" ON "documents" USING btree ("created_at");
CREATE UNIQUE INDEX "documents_filename_idx" ON "documents" USING btree ("filename");
CREATE INDEX "documents_rels_order_idx" ON "documents_rels" USING btree ("order");
CREATE INDEX "documents_rels_parent_idx" ON "documents_rels" USING btree ("parent_id");
CREATE INDEX "documents_rels_path_idx" ON "documents_rels" USING btree ("path");
CREATE INDEX "documents_rels_products_id_idx" ON "documents_rels" USING btree ("products_id");
CREATE INDEX "_documents_v_parent_idx" ON "_documents_v" USING btree ("parent_id");
CREATE INDEX "_documents_v_version_version_publication_status_idx" ON "_documents_v" USING btree ("version_publication_status");
CREATE INDEX "_documents_v_version_version_updated_at_idx" ON "_documents_v" USING btree ("version_updated_at");
CREATE INDEX "_documents_v_version_version_created_at_idx" ON "_documents_v" USING btree ("version_created_at");
CREATE INDEX "_documents_v_version_version_filename_idx" ON "_documents_v" USING btree ("version_filename");
CREATE INDEX "_documents_v_created_at_idx" ON "_documents_v" USING btree ("created_at");
CREATE INDEX "_documents_v_updated_at_idx" ON "_documents_v" USING btree ("updated_at");
CREATE INDEX "_documents_v_rels_order_idx" ON "_documents_v_rels" USING btree ("order");
CREATE INDEX "_documents_v_rels_parent_idx" ON "_documents_v_rels" USING btree ("parent_id");
CREATE INDEX "_documents_v_rels_path_idx" ON "_documents_v_rels" USING btree ("path");
CREATE INDEX "_documents_v_rels_products_id_idx" ON "_documents_v_rels" USING btree ("products_id");
CREATE INDEX "document_requests_lead_idx" ON "document_requests" USING btree ("lead_id");
CREATE INDEX "document_requests_document_idx" ON "document_requests" USING btree ("document_id");
CREATE UNIQUE INDEX "document_requests_submission_id_idx" ON "document_requests" USING btree ("submission_id");
CREATE UNIQUE INDEX "document_requests_token_idx" ON "document_requests" USING btree ("token");
CREATE INDEX "document_requests_updated_at_idx" ON "document_requests" USING btree ("updated_at");
CREATE INDEX "document_requests_created_at_idx" ON "document_requests" USING btree ("created_at");
CREATE INDEX "_news_v_parent_idx" ON "_news_v" USING btree ("parent_id");
CREATE INDEX "_news_v_version_version_publication_status_idx" ON "_news_v" USING btree ("version_publication_status");
CREATE INDEX "_news_v_version_version_slug_idx" ON "_news_v" USING btree ("version_slug");
CREATE INDEX "_news_v_version_version_image_idx" ON "_news_v" USING btree ("version_image_id");
CREATE INDEX "_news_v_version_version_updated_at_idx" ON "_news_v" USING btree ("version_updated_at");
CREATE INDEX "_news_v_version_version_created_at_idx" ON "_news_v" USING btree ("version_created_at");
CREATE INDEX "_news_v_created_at_idx" ON "_news_v" USING btree ("created_at");
CREATE INDEX "_news_v_updated_at_idx" ON "_news_v" USING btree ("updated_at");
CREATE INDEX "applications_needs_order_idx" ON "applications_needs" USING btree ("_order");
CREATE INDEX "applications_needs_parent_id_idx" ON "applications_needs" USING btree ("_parent_id");
CREATE INDEX "_applications_v_version_needs_order_idx" ON "_applications_v_version_needs" USING btree ("_order");
CREATE INDEX "_applications_v_version_needs_parent_id_idx" ON "_applications_v_version_needs" USING btree ("_parent_id");
CREATE INDEX "_applications_v_parent_idx" ON "_applications_v" USING btree ("parent_id");
CREATE INDEX "_applications_v_version_version_publication_status_idx" ON "_applications_v" USING btree ("version_publication_status");
CREATE INDEX "_applications_v_version_version_slug_idx" ON "_applications_v" USING btree ("version_slug");
CREATE INDEX "_applications_v_version_version_image_idx" ON "_applications_v" USING btree ("version_image_id");
CREATE INDEX "_applications_v_version_version_hero_image_idx" ON "_applications_v" USING btree ("version_hero_image_id");
CREATE INDEX "_applications_v_version_version_updated_at_idx" ON "_applications_v" USING btree ("version_updated_at");
CREATE INDEX "_applications_v_version_version_created_at_idx" ON "_applications_v" USING btree ("version_created_at");
CREATE INDEX "_applications_v_created_at_idx" ON "_applications_v" USING btree ("created_at");
CREATE INDEX "_applications_v_updated_at_idx" ON "_applications_v" USING btree ("updated_at");
CREATE INDEX "quotes_items_order_idx" ON "quotes_items" USING btree ("_order");
CREATE INDEX "quotes_items_parent_id_idx" ON "quotes_items" USING btree ("_parent_id");
CREATE INDEX "quotes_items_product_idx" ON "quotes_items" USING btree ("product_id");
CREATE UNIQUE INDEX "quotes_number_idx" ON "quotes" USING btree ("number");
CREATE INDEX "quotes_lead_idx" ON "quotes" USING btree ("lead_id");
CREATE INDEX "quotes_attachment_idx" ON "quotes" USING btree ("attachment_id");
CREATE INDEX "quotes_updated_at_idx" ON "quotes" USING btree ("updated_at");
CREATE INDEX "quotes_created_at_idx" ON "quotes" USING btree ("created_at");
CREATE INDEX "_quotes_v_version_items_order_idx" ON "_quotes_v_version_items" USING btree ("_order");
CREATE INDEX "_quotes_v_version_items_parent_id_idx" ON "_quotes_v_version_items" USING btree ("_parent_id");
CREATE INDEX "_quotes_v_version_items_product_idx" ON "_quotes_v_version_items" USING btree ("product_id");
CREATE INDEX "_quotes_v_parent_idx" ON "_quotes_v" USING btree ("parent_id");
CREATE INDEX "_quotes_v_version_version_number_idx" ON "_quotes_v" USING btree ("version_number");
CREATE INDEX "_quotes_v_version_version_lead_idx" ON "_quotes_v" USING btree ("version_lead_id");
CREATE INDEX "_quotes_v_version_version_attachment_idx" ON "_quotes_v" USING btree ("version_attachment_id");
CREATE INDEX "_quotes_v_version_version_updated_at_idx" ON "_quotes_v" USING btree ("version_updated_at");
CREATE INDEX "_quotes_v_version_version_created_at_idx" ON "_quotes_v" USING btree ("version_created_at");
CREATE INDEX "_quotes_v_created_at_idx" ON "_quotes_v" USING btree ("created_at");
CREATE INDEX "_quotes_v_updated_at_idx" ON "_quotes_v" USING btree ("updated_at");
CREATE UNIQUE INDEX "samples_number_idx" ON "samples" USING btree ("number");
CREATE INDEX "samples_lead_idx" ON "samples" USING btree ("lead_id");
CREATE INDEX "samples_product_idx" ON "samples" USING btree ("product_id");
CREATE INDEX "samples_updated_at_idx" ON "samples" USING btree ("updated_at");
CREATE INDEX "samples_created_at_idx" ON "samples" USING btree ("created_at");
CREATE INDEX "orders_items_order_idx" ON "orders_items" USING btree ("_order");
CREATE INDEX "orders_items_parent_id_idx" ON "orders_items" USING btree ("_parent_id");
CREATE INDEX "orders_items_product_idx" ON "orders_items" USING btree ("product_id");
CREATE UNIQUE INDEX "orders_number_idx" ON "orders" USING btree ("number");
CREATE INDEX "orders_lead_idx" ON "orders" USING btree ("lead_id");
CREATE INDEX "orders_quote_idx" ON "orders" USING btree ("quote_id");
CREATE INDEX "orders_contract_idx" ON "orders" USING btree ("contract_id");
CREATE INDEX "orders_campaign_idx" ON "orders" USING btree ("campaign_id");
CREATE INDEX "orders_updated_at_idx" ON "orders" USING btree ("updated_at");
CREATE INDEX "orders_created_at_idx" ON "orders" USING btree ("created_at");
CREATE INDEX "_orders_v_version_items_order_idx" ON "_orders_v_version_items" USING btree ("_order");
CREATE INDEX "_orders_v_version_items_parent_id_idx" ON "_orders_v_version_items" USING btree ("_parent_id");
CREATE INDEX "_orders_v_version_items_product_idx" ON "_orders_v_version_items" USING btree ("product_id");
CREATE INDEX "_orders_v_parent_idx" ON "_orders_v" USING btree ("parent_id");
CREATE INDEX "_orders_v_version_version_number_idx" ON "_orders_v" USING btree ("version_number");
CREATE INDEX "_orders_v_version_version_lead_idx" ON "_orders_v" USING btree ("version_lead_id");
CREATE INDEX "_orders_v_version_version_quote_idx" ON "_orders_v" USING btree ("version_quote_id");
CREATE INDEX "_orders_v_version_version_contract_idx" ON "_orders_v" USING btree ("version_contract_id");
CREATE INDEX "_orders_v_version_version_campaign_idx" ON "_orders_v" USING btree ("version_campaign_id");
CREATE INDEX "_orders_v_version_version_updated_at_idx" ON "_orders_v" USING btree ("version_updated_at");
CREATE INDEX "_orders_v_version_version_created_at_idx" ON "_orders_v" USING btree ("version_created_at");
CREATE INDEX "_orders_v_created_at_idx" ON "_orders_v" USING btree ("created_at");
CREATE INDEX "_orders_v_updated_at_idx" ON "_orders_v" USING btree ("updated_at");
CREATE UNIQUE INDEX "payments_number_idx" ON "payments" USING btree ("number");
CREATE INDEX "payments_order_idx" ON "payments" USING btree ("order_id");
CREATE INDEX "payments_lead_idx" ON "payments" USING btree ("lead_id");
CREATE UNIQUE INDEX "payments_reference_idx" ON "payments" USING btree ("reference");
CREATE INDEX "payments_updated_at_idx" ON "payments" USING btree ("updated_at");
CREATE INDEX "payments_created_at_idx" ON "payments" USING btree ("created_at");
CREATE INDEX "follow_ups_lead_idx" ON "follow_ups" USING btree ("lead_id");
CREATE INDEX "follow_ups_due_at_idx" ON "follow_ups" USING btree ("due_at");
CREATE INDEX "follow_ups_updated_at_idx" ON "follow_ups" USING btree ("updated_at");
CREATE INDEX "follow_ups_created_at_idx" ON "follow_ups" USING btree ("created_at");
CREATE UNIQUE INDEX "campaigns_code_idx" ON "campaigns" USING btree ("code");
CREATE INDEX "campaigns_updated_at_idx" ON "campaigns" USING btree ("updated_at");
CREATE INDEX "campaigns_created_at_idx" ON "campaigns" USING btree ("created_at");
CREATE INDEX "expenses_campaign_idx" ON "expenses" USING btree ("campaign_id");
CREATE UNIQUE INDEX "expenses_reference_idx" ON "expenses" USING btree ("reference");
CREATE INDEX "expenses_updated_at_idx" ON "expenses" USING btree ("updated_at");
CREATE INDEX "expenses_created_at_idx" ON "expenses" USING btree ("created_at");
CREATE INDEX "business_files_lead_idx" ON "business_files" USING btree ("lead_id");
CREATE INDEX "business_files_updated_at_idx" ON "business_files" USING btree ("updated_at");
CREATE INDEX "business_files_created_at_idx" ON "business_files" USING btree ("created_at");
CREATE UNIQUE INDEX "business_files_filename_idx" ON "business_files" USING btree ("filename");
CREATE INDEX "_site_settings_v_version_version_about_image_idx" ON "_site_settings_v" USING btree ("version_about_image_id");
CREATE INDEX "_site_settings_v_version_version_social_image_idx" ON "_site_settings_v" USING btree ("version_social_image_id");
CREATE INDEX "_site_settings_v_version_version_hero_mobile_poster_idx" ON "_site_settings_v" USING btree ("version_hero_mobile_poster_id");
CREATE INDEX "_site_settings_v_version_version_hero_video_idx" ON "_site_settings_v" USING btree ("version_hero_video_id");
CREATE INDEX "_site_settings_v_version_version_hero_poster_idx" ON "_site_settings_v" USING btree ("version_hero_poster_id");
CREATE INDEX "_site_settings_v_created_at_idx" ON "_site_settings_v" USING btree ("created_at");
CREATE INDEX "_site_settings_v_updated_at_idx" ON "_site_settings_v" USING btree ("updated_at");
ALTER TABLE "users" ADD CONSTRAINT "users_team_id_teams_id_fk" FOREIGN KEY ("team_id") REFERENCES "public"."teams"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "leads" ADD CONSTRAINT "leads_team_id_teams_id_fk" FOREIGN KEY ("team_id") REFERENCES "public"."teams"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "leads" ADD CONSTRAINT "leads_scenario_id_applications_id_fk" FOREIGN KEY ("scenario_id") REFERENCES "public"."applications"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "leads" ADD CONSTRAINT "leads_requested_product_id_products_id_fk" FOREIGN KEY ("requested_product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "products" ADD CONSTRAINT "products_series_id_series_id_fk" FOREIGN KEY ("series_id") REFERENCES "public"."series"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "applications" ADD CONSTRAINT "applications_hero_image_id_media_id_fk" FOREIGN KEY ("hero_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_teams_fk" FOREIGN KEY ("teams_id") REFERENCES "public"."teams"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_series_fk" FOREIGN KEY ("series_id") REFERENCES "public"."series"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_videos_fk" FOREIGN KEY ("videos_id") REFERENCES "public"."videos"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_documents_fk" FOREIGN KEY ("documents_id") REFERENCES "public"."documents"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_document_requests_fk" FOREIGN KEY ("document_requests_id") REFERENCES "public"."document_requests"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_quotes_fk" FOREIGN KEY ("quotes_id") REFERENCES "public"."quotes"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_samples_fk" FOREIGN KEY ("samples_id") REFERENCES "public"."samples"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_orders_fk" FOREIGN KEY ("orders_id") REFERENCES "public"."orders"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_payments_fk" FOREIGN KEY ("payments_id") REFERENCES "public"."payments"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_follow_ups_fk" FOREIGN KEY ("follow_ups_id") REFERENCES "public"."follow_ups"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_campaigns_fk" FOREIGN KEY ("campaigns_id") REFERENCES "public"."campaigns"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_expenses_fk" FOREIGN KEY ("expenses_id") REFERENCES "public"."expenses"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_business_files_fk" FOREIGN KEY ("business_files_id") REFERENCES "public"."business_files"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_about_image_id_media_id_fk" FOREIGN KEY ("about_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_social_image_id_media_id_fk" FOREIGN KEY ("social_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_hero_mobile_poster_id_media_id_fk" FOREIGN KEY ("hero_mobile_poster_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_hero_video_id_videos_id_fk" FOREIGN KEY ("hero_video_id") REFERENCES "public"."videos"("id") ON DELETE set null ON UPDATE no action;
CREATE INDEX "users_team_idx" ON "users" USING btree ("team_id");
CREATE INDEX "leads_team_idx" ON "leads" USING btree ("team_id");
CREATE INDEX "leads_scenario_idx" ON "leads" USING btree ("scenario_id");
CREATE INDEX "leads_requested_product_idx" ON "leads" USING btree ("requested_product_id");
CREATE UNIQUE INDEX "products_model_number_idx" ON "products" USING btree ("model_number");
CREATE INDEX "products_series_idx" ON "products" USING btree ("series_id");
CREATE INDEX "news_publication_status_idx" ON "news" USING btree ("publication_status");
CREATE INDEX "applications_publication_status_idx" ON "applications" USING btree ("publication_status");
CREATE INDEX "applications_hero_image_idx" ON "applications" USING btree ("hero_image_id");
CREATE INDEX "payload_locked_documents_rels_teams_id_idx" ON "payload_locked_documents_rels" USING btree ("teams_id");
CREATE INDEX "payload_locked_documents_rels_series_id_idx" ON "payload_locked_documents_rels" USING btree ("series_id");
CREATE INDEX "payload_locked_documents_rels_videos_id_idx" ON "payload_locked_documents_rels" USING btree ("videos_id");
CREATE INDEX "payload_locked_documents_rels_documents_id_idx" ON "payload_locked_documents_rels" USING btree ("documents_id");
CREATE INDEX "payload_locked_documents_rels_document_requests_id_idx" ON "payload_locked_documents_rels" USING btree ("document_requests_id");
CREATE INDEX "payload_locked_documents_rels_quotes_id_idx" ON "payload_locked_documents_rels" USING btree ("quotes_id");
CREATE INDEX "payload_locked_documents_rels_samples_id_idx" ON "payload_locked_documents_rels" USING btree ("samples_id");
CREATE INDEX "payload_locked_documents_rels_orders_id_idx" ON "payload_locked_documents_rels" USING btree ("orders_id");
CREATE INDEX "payload_locked_documents_rels_payments_id_idx" ON "payload_locked_documents_rels" USING btree ("payments_id");
CREATE INDEX "payload_locked_documents_rels_follow_ups_id_idx" ON "payload_locked_documents_rels" USING btree ("follow_ups_id");
CREATE INDEX "payload_locked_documents_rels_campaigns_id_idx" ON "payload_locked_documents_rels" USING btree ("campaigns_id");
CREATE INDEX "payload_locked_documents_rels_expenses_id_idx" ON "payload_locked_documents_rels" USING btree ("expenses_id");
CREATE INDEX "payload_locked_documents_rels_business_files_id_idx" ON "payload_locked_documents_rels" USING btree ("business_files_id");
CREATE INDEX "site_settings_about_image_idx" ON "site_settings" USING btree ("about_image_id");
CREATE INDEX "site_settings_social_image_idx" ON "site_settings" USING btree ("social_image_id");
CREATE INDEX "site_settings_hero_mobile_poster_idx" ON "site_settings" USING btree ("hero_mobile_poster_id");
CREATE INDEX "site_settings_hero_video_idx" ON "site_settings" USING btree ("hero_video_id");
UPDATE news SET publication_status='published';
UPDATE applications SET publication_status='published';
`)}
export async function down({db}:MigrateDownArgs){throw new Error('Business migration contains business records. Restore the verified database and file backup instead of deleting them.')}
