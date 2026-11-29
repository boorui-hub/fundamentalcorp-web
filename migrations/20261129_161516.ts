import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."_locales" AS ENUM('zh', 'en', 'vi');
  CREATE TYPE "public"."enum_cross_brand_parts_applications" AS ENUM('automotive', 'industrial', 'security', 'medical', 'consumer');
  CREATE TYPE "public"."enum_cross_brand_parts_publication_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_cross_brand_parts_brand" AS ENUM('Samsung', 'Kioxia', 'Micron', 'SK hynix', 'SanDisk / WD', 'YMTC', 'Winbond', 'Macronix', 'Other');
  CREATE TYPE "public"."enum_cross_brand_parts_category" AS ENUM('eMMC', 'UFS', 'SPI NAND', 'Parallel NAND', 'LPDDR', 'ePOP');
  CREATE TYPE "public"."enum__cross_brand_parts_v_version_applications" AS ENUM('automotive', 'industrial', 'security', 'medical', 'consumer');
  CREATE TYPE "public"."enum__cross_brand_parts_v_version_publication_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__cross_brand_parts_v_version_brand" AS ENUM('Samsung', 'Kioxia', 'Micron', 'SK hynix', 'SanDisk / WD', 'YMTC', 'Winbond', 'Macronix', 'Other');
  CREATE TYPE "public"."enum__cross_brand_parts_v_version_category" AS ENUM('eMMC', 'UFS', 'SPI NAND', 'Parallel NAND', 'LPDDR', 'ePOP');
  CREATE TYPE "public"."enum_part_records_publication_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_part_records_brand" AS ENUM('FORESEE', 'Samsung', 'Kioxia', 'Micron', 'SK hynix', 'SanDisk / WD', 'YMTC', 'Winbond', 'Macronix', 'Other');
  CREATE TYPE "public"."enum_part_records_category" AS ENUM('eMMC', 'UFS', 'SPI NAND', 'Parallel NAND', 'LPDDR', 'ePOP');
  CREATE TYPE "public"."enum_part_records_verdict" AS ENUM('own-series', 'other-brand', 'unmapped', 'not-found');
  CREATE TYPE "public"."enum_part_queries_kind" AS ENUM('model-query', 'datasheet-upload', 'datasheet', 'sample', 'fae');
  CREATE TYPE "public"."enum_part_queries_application" AS ENUM('automotive', 'industrial', 'security', 'medical', 'consumer');
  CREATE TYPE "public"."enum_part_queries_status" AS ENUM('pending', 'processing', 'resolved');
  CREATE TYPE "public"."enum_series_applications_icon" AS ENUM('phone', 'tablet', 'watch', 'band', 'earphone', 'tv', 'ipc', 'car', 'box', 'chip');
  CREATE TYPE "public"."enum_series_table_columns_source" AS ENUM('series', 'name', 'modelNumber', 'nandFlash', 'capacity', 'protocol', 'interface', 'package', 'temperature', 'voltage', 'dimensions', 'bitWidth', 'dataRate', 'lifecycle');
  CREATE TYPE "public"."enum__series_v_version_applications_icon" AS ENUM('phone', 'tablet', 'watch', 'band', 'earphone', 'tv', 'ipc', 'car', 'box', 'chip');
  CREATE TYPE "public"."enum__series_v_version_table_columns_source" AS ENUM('series', 'name', 'modelNumber', 'nandFlash', 'capacity', 'protocol', 'interface', 'package', 'temperature', 'voltage', 'dimensions', 'bitWidth', 'dataRate', 'lifecycle');
  CREATE TYPE "public"."enum_media_project_category" AS ENUM('hero', 'products', 'applications', 'solutions', 'videos', 'brand');
  CREATE TYPE "public"."enum_media_media_type" AS ENUM('image', 'video');
  CREATE TYPE "public"."enum_posts_publication_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_posts_category" AS ENUM('技术洞察', '公司动态', '应用笔记');
  CREATE TYPE "public"."enum__posts_v_version_publication_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__posts_v_version_category" AS ENUM('技术洞察', '公司动态', '应用笔记');
  CREATE TYPE "public"."enum_site_builder_blocks_stats_tone" AS ENUM('inherit', 'white', 'muted', 'dark');
  CREATE TYPE "public"."enum_site_builder_blocks_stats_spacing" AS ENUM('inherit', 'compact', 'normal', 'wide');
  CREATE TYPE "public"."enum_site_builder_blocks_stats_alignment" AS ENUM('left', 'center');
  CREATE TYPE "public"."enum_site_builder_blocks_products_data_source_collection" AS ENUM('products', 'applications', 'posts');
  CREATE TYPE "public"."enum_site_builder_blocks_products_data_source_category" AS ENUM('all', 'emmc', 'ufs', 'lpddr5', 'lpddr4x', 'slc', 'mlc', 'tlc');
  CREATE TYPE "public"."enum_site_builder_blocks_global_presence_tone" AS ENUM('inherit', 'white', 'muted', 'dark');
  CREATE TYPE "public"."enum_site_builder_blocks_global_presence_spacing" AS ENUM('inherit', 'compact', 'normal', 'wide');
  CREATE TYPE "public"."enum_site_builder_blocks_global_presence_alignment" AS ENUM('left', 'center');
  CREATE TYPE "public"."enum_site_builder_blocks_feature_grid_tone" AS ENUM('inherit', 'white', 'muted', 'dark');
  CREATE TYPE "public"."enum_site_builder_blocks_feature_grid_spacing" AS ENUM('inherit', 'compact', 'normal', 'wide');
  CREATE TYPE "public"."enum_site_builder_blocks_feature_grid_alignment" AS ENUM('left', 'center');
  CREATE TYPE "public"."enum_site_builder_blocks_product_grid_data_source_collection" AS ENUM('products', 'applications', 'posts');
  CREATE TYPE "public"."enum_site_builder_blocks_product_grid_data_source_category" AS ENUM('all', 'emmc', 'ufs', 'lpddr5', 'lpddr4x', 'slc', 'mlc', 'tlc');
  CREATE TYPE "public"."enum_site_builder_blocks_product_grid_tone" AS ENUM('inherit', 'white', 'muted', 'dark');
  CREATE TYPE "public"."enum_site_builder_blocks_product_grid_spacing" AS ENUM('inherit', 'compact', 'normal', 'wide');
  CREATE TYPE "public"."enum_site_builder_blocks_product_grid_alignment" AS ENUM('left', 'center');
  CREATE TYPE "public"."enum_site_builder_blocks_marquee_tone" AS ENUM('inherit', 'white', 'muted', 'dark');
  CREATE TYPE "public"."enum_site_builder_blocks_marquee_spacing" AS ENUM('inherit', 'compact', 'normal', 'wide');
  CREATE TYPE "public"."enum_site_builder_blocks_marquee_alignment" AS ENUM('left', 'center');
  CREATE TYPE "public"."enum_site_builder_blocks_lead_form_tone" AS ENUM('inherit', 'white', 'muted', 'dark');
  CREATE TYPE "public"."enum_site_builder_blocks_lead_form_spacing" AS ENUM('inherit', 'compact', 'normal', 'wide');
  CREATE TYPE "public"."enum_site_builder_blocks_lead_form_alignment" AS ENUM('left', 'center');
  CREATE TYPE "public"."enum__site_builder_v_blocks_stats_tone" AS ENUM('inherit', 'white', 'muted', 'dark');
  CREATE TYPE "public"."enum__site_builder_v_blocks_stats_spacing" AS ENUM('inherit', 'compact', 'normal', 'wide');
  CREATE TYPE "public"."enum__site_builder_v_blocks_stats_alignment" AS ENUM('left', 'center');
  CREATE TYPE "public"."enum__site_builder_v_blocks_products_data_source_collection" AS ENUM('products', 'applications', 'posts');
  CREATE TYPE "public"."enum__site_builder_v_blocks_products_data_source_category" AS ENUM('all', 'emmc', 'ufs', 'lpddr5', 'lpddr4x', 'slc', 'mlc', 'tlc');
  CREATE TYPE "public"."enum__site_builder_v_blocks_global_presence_tone" AS ENUM('inherit', 'white', 'muted', 'dark');
  CREATE TYPE "public"."enum__site_builder_v_blocks_global_presence_spacing" AS ENUM('inherit', 'compact', 'normal', 'wide');
  CREATE TYPE "public"."enum__site_builder_v_blocks_global_presence_alignment" AS ENUM('left', 'center');
  CREATE TYPE "public"."enum__site_builder_v_blocks_feature_grid_tone" AS ENUM('inherit', 'white', 'muted', 'dark');
  CREATE TYPE "public"."enum__site_builder_v_blocks_feature_grid_spacing" AS ENUM('inherit', 'compact', 'normal', 'wide');
  CREATE TYPE "public"."enum__site_builder_v_blocks_feature_grid_alignment" AS ENUM('left', 'center');
  CREATE TYPE "public"."enum__site_builder_v_blocks_product_grid_data_source_collection" AS ENUM('products', 'applications', 'posts');
  CREATE TYPE "public"."enum__site_builder_v_blocks_product_grid_data_source_category" AS ENUM('all', 'emmc', 'ufs', 'lpddr5', 'lpddr4x', 'slc', 'mlc', 'tlc');
  CREATE TYPE "public"."enum__site_builder_v_blocks_product_grid_tone" AS ENUM('inherit', 'white', 'muted', 'dark');
  CREATE TYPE "public"."enum__site_builder_v_blocks_product_grid_spacing" AS ENUM('inherit', 'compact', 'normal', 'wide');
  CREATE TYPE "public"."enum__site_builder_v_blocks_product_grid_alignment" AS ENUM('left', 'center');
  CREATE TYPE "public"."enum__site_builder_v_blocks_marquee_tone" AS ENUM('inherit', 'white', 'muted', 'dark');
  CREATE TYPE "public"."enum__site_builder_v_blocks_marquee_spacing" AS ENUM('inherit', 'compact', 'normal', 'wide');
  CREATE TYPE "public"."enum__site_builder_v_blocks_marquee_alignment" AS ENUM('left', 'center');
  CREATE TYPE "public"."enum__site_builder_v_blocks_lead_form_tone" AS ENUM('inherit', 'white', 'muted', 'dark');
  CREATE TYPE "public"."enum__site_builder_v_blocks_lead_form_spacing" AS ENUM('inherit', 'compact', 'normal', 'wide');
  CREATE TYPE "public"."enum__site_builder_v_blocks_lead_form_alignment" AS ENUM('left', 'center');
  CREATE TYPE "public"."enum__site_builder_v_published_locale" AS ENUM('zh', 'en', 'vi');
  ALTER TYPE "public"."enum_products_category" ADD VALUE 'Parallel NAND';
  ALTER TYPE "public"."enum_products_category" ADD VALUE 'LPDDR';
  ALTER TYPE "public"."enum_products_category" ADD VALUE 'ePOP';
  ALTER TYPE "public"."enum__products_v_version_category" ADD VALUE 'Parallel NAND';
  ALTER TYPE "public"."enum__products_v_version_category" ADD VALUE 'LPDDR';
  ALTER TYPE "public"."enum__products_v_version_category" ADD VALUE 'ePOP';
  ALTER TYPE "public"."enum_series_category" ADD VALUE 'Parallel NAND';
  ALTER TYPE "public"."enum_series_category" ADD VALUE 'LPDDR';
  ALTER TYPE "public"."enum_series_category" ADD VALUE 'ePOP';
  ALTER TYPE "public"."enum__series_v_version_category" ADD VALUE 'Parallel NAND';
  ALTER TYPE "public"."enum__series_v_version_category" ADD VALUE 'LPDDR';
  ALTER TYPE "public"."enum__series_v_version_category" ADD VALUE 'ePOP';
  ALTER TYPE "public"."enum_media_purpose" ADD VALUE 'heroDesktopWide' BEFORE 'heroMobile';
  ALTER TYPE "public"."enum_media_purpose" ADD VALUE 'technologyWide' BEFORE 'sceneCard';
  ALTER TYPE "public"."enum_media_purpose" ADD VALUE 'sceneCardWide' BEFORE 'sceneHero';
  CREATE TABLE "products_locales" (
  	"seo_title" varchar,
  	"seo_description" varchar,
  	"name" varchar NOT NULL,
  	"tagline" varchar,
  	"description" varchar,
  	"capacity" varchar,
  	"interface" varchar,
  	"temperature" varchar,
  	"package" varchar,
  	"nand_flash" varchar,
  	"protocol" varchar,
  	"voltage" varchar,
  	"dimensions" varchar,
  	"bit_width" varchar,
  	"data_rate" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_products_v_locales" (
  	"version_seo_title" varchar,
  	"version_seo_description" varchar,
  	"version_name" varchar NOT NULL,
  	"version_tagline" varchar,
  	"version_description" varchar,
  	"version_capacity" varchar,
  	"version_interface" varchar,
  	"version_temperature" varchar,
  	"version_package" varchar,
  	"version_nand_flash" varchar,
  	"version_protocol" varchar,
  	"version_voltage" varchar,
  	"version_dimensions" varchar,
  	"version_bit_width" varchar,
  	"version_data_rate" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "cross_brand_parts_applications" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_cross_brand_parts_applications",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "cross_brand_parts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"publication_status" "enum_cross_brand_parts_publication_status" DEFAULT 'draft' NOT NULL,
  	"brand" "enum_cross_brand_parts_brand" NOT NULL,
  	"model_number" varchar NOT NULL,
  	"normalized_key" varchar,
  	"category" "enum_cross_brand_parts_category" NOT NULL,
  	"capacity" varchar,
  	"interface" varchar,
  	"protocol" varchar,
  	"temperature" varchar,
  	"package" varchar,
  	"voltage" varchar,
  	"dimensions" varchar,
  	"data_rate" varchar,
  	"nand_flash" varchar,
  	"datasheet_url" varchar,
  	"source_url" varchar,
  	"verified" boolean DEFAULT false,
  	"verified_at" timestamp(3) with time zone,
  	"notes" varchar,
  	"sort_order" numeric DEFAULT 0,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_cross_brand_parts_v_version_applications" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum__cross_brand_parts_v_version_applications",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "_cross_brand_parts_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_publication_status" "enum__cross_brand_parts_v_version_publication_status" DEFAULT 'draft' NOT NULL,
  	"version_brand" "enum__cross_brand_parts_v_version_brand" NOT NULL,
  	"version_model_number" varchar NOT NULL,
  	"version_normalized_key" varchar,
  	"version_category" "enum__cross_brand_parts_v_version_category" NOT NULL,
  	"version_capacity" varchar,
  	"version_interface" varchar,
  	"version_protocol" varchar,
  	"version_temperature" varchar,
  	"version_package" varchar,
  	"version_voltage" varchar,
  	"version_dimensions" varchar,
  	"version_data_rate" varchar,
  	"version_nand_flash" varchar,
  	"version_datasheet_url" varchar,
  	"version_source_url" varchar,
  	"version_verified" boolean DEFAULT false,
  	"version_verified_at" timestamp(3) with time zone,
  	"version_notes" varchar,
  	"version_sort_order" numeric DEFAULT 0,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "part_records" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"publication_status" "enum_part_records_publication_status" DEFAULT 'draft' NOT NULL,
  	"brand" "enum_part_records_brand" NOT NULL,
  	"model_number" varchar NOT NULL,
  	"normalized_key" varchar,
  	"category" "enum_part_records_category",
  	"verdict" "enum_part_records_verdict" DEFAULT 'unmapped' NOT NULL,
  	"series_id" integer,
  	"product_id" integer,
  	"evidence" varchar,
  	"source_url" varchar,
  	"verified" boolean DEFAULT false,
  	"verified_at" timestamp(3) with time zone,
  	"notes" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "part_records_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"documents_id" integer
  );
  
  CREATE TABLE "part_queries" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"lead_id" integer NOT NULL,
  	"submission_id" varchar,
  	"kind" "enum_part_queries_kind" DEFAULT 'model-query' NOT NULL,
  	"brand" varchar,
  	"model_number" varchar NOT NULL,
  	"company_name" varchar NOT NULL,
  	"contact_name" varchar NOT NULL,
  	"email" varchar NOT NULL,
  	"phone" varchar,
  	"application" "enum_part_queries_application" NOT NULL,
  	"requirement" varchar,
  	"status" "enum_part_queries_status" DEFAULT 'pending' NOT NULL,
  	"note" varchar,
  	"source" varchar DEFAULT 'selection-center',
  	"landing_path" varchar,
  	"consent_at" timestamp(3) with time zone,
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
  
  CREATE TABLE "series_advantages" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "series_advantages_locales" (
  	"text" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "series_features" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"highlight" boolean DEFAULT false
  );
  
  CREATE TABLE "series_features_locales" (
  	"title" varchar NOT NULL,
  	"description" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "series_applications" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"icon" "enum_series_applications_icon" DEFAULT 'chip'
  );
  
  CREATE TABLE "series_applications_locales" (
  	"label" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "series_platforms" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"vendor" varchar
  );
  
  CREATE TABLE "series_platforms_locales" (
  	"name" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "series_table_columns" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"source" "enum_series_table_columns_source" NOT NULL
  );
  
  CREATE TABLE "series_table_columns_locales" (
  	"label" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "series_locales" (
  	"name" varchar NOT NULL,
  	"summary" varchar,
  	"description" varchar,
  	"note" varchar,
  	"spec_rows_heading" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_series_v_version_advantages" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_series_v_version_advantages_locales" (
  	"text" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_series_v_version_features" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"highlight" boolean DEFAULT false,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_series_v_version_features_locales" (
  	"title" varchar NOT NULL,
  	"description" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_series_v_version_applications" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"icon" "enum__series_v_version_applications_icon" DEFAULT 'chip',
  	"_uuid" varchar
  );
  
  CREATE TABLE "_series_v_version_applications_locales" (
  	"label" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_series_v_version_platforms" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"vendor" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_series_v_version_platforms_locales" (
  	"name" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_series_v_version_table_columns" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"source" "enum__series_v_version_table_columns_source" NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_series_v_version_table_columns_locales" (
  	"label" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_series_v_locales" (
  	"version_name" varchar NOT NULL,
  	"version_summary" varchar,
  	"version_description" varchar,
  	"version_note" varchar,
  	"version_spec_rows_heading" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "media_locales" (
  	"alt" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "documents_locales" (
  	"title" varchar NOT NULL,
  	"summary" varchar,
  	"change_log" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_documents_v_locales" (
  	"version_title" varchar NOT NULL,
  	"version_summary" varchar,
  	"version_change_log" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "applications_needs_locales" (
  	"title" varchar NOT NULL,
  	"description" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "applications_locales" (
  	"eyebrow" varchar,
  	"headline" varchar,
  	"title" varchar NOT NULL,
  	"description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_applications_v_version_needs_locales" (
  	"title" varchar NOT NULL,
  	"description" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_applications_v_locales" (
  	"version_eyebrow" varchar,
  	"version_headline" varchar,
  	"version_title" varchar NOT NULL,
  	"version_description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "posts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"_order" varchar,
  	"image_id" integer,
  	"publication_status" "enum_posts_publication_status" DEFAULT 'draft' NOT NULL,
  	"slug" varchar NOT NULL,
  	"category" "enum_posts_category",
  	"published_at" timestamp(3) with time zone,
  	"is_sample" boolean DEFAULT true,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "posts_locales" (
  	"title" varchar NOT NULL,
  	"summary" varchar,
  	"content" jsonb,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_posts_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version__order" varchar,
  	"version_image_id" integer,
  	"version_publication_status" "enum__posts_v_version_publication_status" DEFAULT 'draft' NOT NULL,
  	"version_slug" varchar NOT NULL,
  	"version_category" "enum__posts_v_version_category",
  	"version_published_at" timestamp(3) with time zone,
  	"version_is_sample" boolean DEFAULT true,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_posts_v_locales" (
  	"version_title" varchar NOT NULL,
  	"version_summary" varchar,
  	"version_content" jsonb,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "site_settings_hero_slides" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"cta_href" varchar DEFAULT '/applications/industrial-pc'
  );
  
  CREATE TABLE "site_settings_hero_slides_locales" (
  	"tab" varchar NOT NULL,
  	"tab_title" varchar NOT NULL,
  	"tab_subtitle" varchar,
  	"title_line1" varchar NOT NULL,
  	"title_line2" varchar,
  	"title_highlight" varchar NOT NULL,
  	"description" varchar,
  	"cta_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "site_settings_locales" (
  	"applications_description" varchar,
  	"technology_heading" varchar,
  	"technology_description" varchar,
  	"process_heading" varchar,
  	"process_title1" varchar,
  	"process_body1" varchar,
  	"process_title2" varchar,
  	"process_body2" varchar,
  	"process_title3" varchar,
  	"process_body3" varchar,
  	"insights_heading" varchar,
  	"hero_title_line1" varchar,
  	"hero_title_line2" varchar,
  	"hero_title_highlight" varchar,
  	"hero_description" varchar,
  	"hero_cta_label" varchar,
  	"hero_secondary_cta_label" varchar,
  	"products_heading" varchar,
  	"applications_heading" varchar,
  	"cta_heading" varchar,
  	"about_title" varchar,
  	"about_description" varchar,
  	"brand_name" varchar,
  	"tagline" varchar,
  	"address" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_site_settings_v_version_hero_slides" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"cta_href" varchar DEFAULT '/applications/industrial-pc',
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_settings_v_version_hero_slides_locales" (
  	"tab" varchar NOT NULL,
  	"tab_title" varchar NOT NULL,
  	"tab_subtitle" varchar,
  	"title_line1" varchar NOT NULL,
  	"title_line2" varchar,
  	"title_highlight" varchar NOT NULL,
  	"description" varchar,
  	"cta_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_site_settings_v_locales" (
  	"version_applications_description" varchar,
  	"version_technology_heading" varchar,
  	"version_technology_description" varchar,
  	"version_process_heading" varchar,
  	"version_process_title1" varchar,
  	"version_process_body1" varchar,
  	"version_process_title2" varchar,
  	"version_process_body2" varchar,
  	"version_process_title3" varchar,
  	"version_process_body3" varchar,
  	"version_insights_heading" varchar,
  	"version_hero_title_line1" varchar,
  	"version_hero_title_line2" varchar,
  	"version_hero_title_highlight" varchar,
  	"version_hero_description" varchar,
  	"version_hero_cta_label" varchar,
  	"version_hero_secondary_cta_label" varchar,
  	"version_products_heading" varchar,
  	"version_applications_heading" varchar,
  	"version_cta_heading" varchar,
  	"version_about_title" varchar,
  	"version_about_description" varchar,
  	"version_brand_name" varchar,
  	"version_tagline" varchar,
  	"version_address" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "site_builder_blocks_hero_slides" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"cta_href" varchar DEFAULT '/applications/industrial-pc'
  );
  
  CREATE TABLE "site_builder_blocks_hero_slides_locales" (
  	"tab" varchar,
  	"tab_title" varchar,
  	"tab_subtitle" varchar,
  	"title_line1" varchar,
  	"title_line2" varchar,
  	"title_highlight" varchar,
  	"description" varchar,
  	"cta_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "site_builder_blocks_hero_locales" (
  	"title" varchar,
  	"subtitle" varchar,
  	"title_highlight" varchar,
  	"text" varchar,
  	"button_label" varchar,
  	"secondary_button_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "site_builder_blocks_stats" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"enabled" boolean DEFAULT true,
  	"anchor" varchar,
  	"button_u_r_l" varchar,
  	"tone" "enum_site_builder_blocks_stats_tone" DEFAULT 'inherit',
  	"spacing" "enum_site_builder_blocks_stats_spacing" DEFAULT 'inherit',
  	"alignment" "enum_site_builder_blocks_stats_alignment" DEFAULT 'left',
  	"block_name" varchar
  );
  
  CREATE TABLE "site_builder_blocks_stats_locales" (
  	"title" varchar,
  	"subtitle" varchar,
  	"text" varchar,
  	"button_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "site_builder_blocks_products_locales" (
  	"title" varchar,
  	"subtitle" varchar,
  	"text" varchar,
  	"button_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "site_builder_blocks_applications_locales" (
  	"title" varchar,
  	"subtitle" varchar,
  	"text" varchar,
  	"button_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "site_builder_blocks_technology_locales" (
  	"title" varchar,
  	"subtitle" varchar,
  	"text" varchar,
  	"button_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "site_builder_blocks_process_locales" (
  	"title" varchar,
  	"subtitle" varchar,
  	"text" varchar,
  	"button_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "site_builder_blocks_news_locales" (
  	"title" varchar,
  	"subtitle" varchar,
  	"text" varchar,
  	"button_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "site_builder_blocks_global_presence" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"enabled" boolean DEFAULT true,
  	"anchor" varchar,
  	"button_u_r_l" varchar,
  	"tone" "enum_site_builder_blocks_global_presence_tone" DEFAULT 'inherit',
  	"spacing" "enum_site_builder_blocks_global_presence_spacing" DEFAULT 'inherit',
  	"alignment" "enum_site_builder_blocks_global_presence_alignment" DEFAULT 'left',
  	"block_name" varchar
  );
  
  CREATE TABLE "site_builder_blocks_global_presence_locales" (
  	"title" varchar,
  	"subtitle" varchar,
  	"text" varchar,
  	"button_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "site_builder_blocks_cta_locales" (
  	"title" varchar,
  	"subtitle" varchar,
  	"text" varchar,
  	"button_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "site_builder_blocks_feature_grid_features" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"icon" varchar DEFAULT 'ShieldCheck'
  );
  
  CREATE TABLE "site_builder_blocks_feature_grid_features_locales" (
  	"badge" varchar,
  	"title" varchar,
  	"description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "site_builder_blocks_feature_grid" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"enabled" boolean DEFAULT true,
  	"anchor" varchar,
  	"button_u_r_l" varchar,
  	"tone" "enum_site_builder_blocks_feature_grid_tone" DEFAULT 'inherit',
  	"spacing" "enum_site_builder_blocks_feature_grid_spacing" DEFAULT 'inherit',
  	"alignment" "enum_site_builder_blocks_feature_grid_alignment" DEFAULT 'left',
  	"block_name" varchar
  );
  
  CREATE TABLE "site_builder_blocks_feature_grid_locales" (
  	"title" varchar,
  	"subtitle" varchar,
  	"text" varchar,
  	"button_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "site_builder_blocks_product_grid" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"enabled" boolean DEFAULT true,
  	"anchor" varchar,
  	"button_u_r_l" varchar,
  	"data_source_collection" "enum_site_builder_blocks_product_grid_data_source_collection" DEFAULT 'products',
  	"data_source_category" "enum_site_builder_blocks_product_grid_data_source_category" DEFAULT 'all',
  	"data_source_limit" numeric DEFAULT 6,
  	"tone" "enum_site_builder_blocks_product_grid_tone" DEFAULT 'inherit',
  	"spacing" "enum_site_builder_blocks_product_grid_spacing" DEFAULT 'inherit',
  	"alignment" "enum_site_builder_blocks_product_grid_alignment" DEFAULT 'left',
  	"block_name" varchar
  );
  
  CREATE TABLE "site_builder_blocks_product_grid_locales" (
  	"title" varchar,
  	"subtitle" varchar,
  	"text" varchar,
  	"button_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "site_builder_blocks_marquee" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"enabled" boolean DEFAULT true,
  	"anchor" varchar,
  	"button_u_r_l" varchar,
  	"tone" "enum_site_builder_blocks_marquee_tone" DEFAULT 'inherit',
  	"spacing" "enum_site_builder_blocks_marquee_spacing" DEFAULT 'inherit',
  	"alignment" "enum_site_builder_blocks_marquee_alignment" DEFAULT 'left',
  	"block_name" varchar
  );
  
  CREATE TABLE "site_builder_blocks_marquee_locales" (
  	"title" varchar,
  	"subtitle" varchar,
  	"text" varchar,
  	"button_label" varchar,
  	"marquee_text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "site_builder_blocks_lead_form" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"enabled" boolean DEFAULT true,
  	"anchor" varchar,
  	"button_u_r_l" varchar,
  	"show_company" boolean DEFAULT true,
  	"show_application" boolean DEFAULT true,
  	"show_estimated_volume" boolean DEFAULT true,
  	"tone" "enum_site_builder_blocks_lead_form_tone" DEFAULT 'inherit',
  	"spacing" "enum_site_builder_blocks_lead_form_spacing" DEFAULT 'inherit',
  	"alignment" "enum_site_builder_blocks_lead_form_alignment" DEFAULT 'left',
  	"block_name" varchar
  );
  
  CREATE TABLE "site_builder_blocks_lead_form_locales" (
  	"title" varchar,
  	"subtitle" varchar,
  	"text" varchar,
  	"button_label" varchar,
  	"form_goal" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "site_builder_blocks_text_locales" (
  	"title" varchar,
  	"subtitle" varchar,
  	"text" varchar,
  	"button_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "site_builder_blocks_image_text_locales" (
  	"title" varchar,
  	"subtitle" varchar,
  	"text" varchar,
  	"button_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "site_builder_blocks_image_locales" (
  	"title" varchar,
  	"subtitle" varchar,
  	"text" varchar,
  	"button_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "site_builder_navigation_children_locales" (
  	"label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "site_builder_navigation_locales" (
  	"label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "site_builder_locales" (
  	"seo_title" varchar,
  	"seo_description" varchar,
  	"seo_keywords" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_site_builder_v_blocks_hero_slides" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"cta_href" varchar DEFAULT '/applications/industrial-pc',
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_builder_v_blocks_hero_slides_locales" (
  	"tab" varchar,
  	"tab_title" varchar,
  	"tab_subtitle" varchar,
  	"title_line1" varchar,
  	"title_line2" varchar,
  	"title_highlight" varchar,
  	"description" varchar,
  	"cta_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_site_builder_v_blocks_hero_locales" (
  	"title" varchar,
  	"subtitle" varchar,
  	"title_highlight" varchar,
  	"text" varchar,
  	"button_label" varchar,
  	"secondary_button_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_site_builder_v_blocks_stats" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"enabled" boolean DEFAULT true,
  	"anchor" varchar,
  	"button_u_r_l" varchar,
  	"tone" "enum__site_builder_v_blocks_stats_tone" DEFAULT 'inherit',
  	"spacing" "enum__site_builder_v_blocks_stats_spacing" DEFAULT 'inherit',
  	"alignment" "enum__site_builder_v_blocks_stats_alignment" DEFAULT 'left',
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_site_builder_v_blocks_stats_locales" (
  	"title" varchar,
  	"subtitle" varchar,
  	"text" varchar,
  	"button_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_site_builder_v_blocks_products_locales" (
  	"title" varchar,
  	"subtitle" varchar,
  	"text" varchar,
  	"button_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_site_builder_v_blocks_applications_locales" (
  	"title" varchar,
  	"subtitle" varchar,
  	"text" varchar,
  	"button_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_site_builder_v_blocks_technology_locales" (
  	"title" varchar,
  	"subtitle" varchar,
  	"text" varchar,
  	"button_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_site_builder_v_blocks_process_locales" (
  	"title" varchar,
  	"subtitle" varchar,
  	"text" varchar,
  	"button_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_site_builder_v_blocks_news_locales" (
  	"title" varchar,
  	"subtitle" varchar,
  	"text" varchar,
  	"button_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_site_builder_v_blocks_global_presence" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"enabled" boolean DEFAULT true,
  	"anchor" varchar,
  	"button_u_r_l" varchar,
  	"tone" "enum__site_builder_v_blocks_global_presence_tone" DEFAULT 'inherit',
  	"spacing" "enum__site_builder_v_blocks_global_presence_spacing" DEFAULT 'inherit',
  	"alignment" "enum__site_builder_v_blocks_global_presence_alignment" DEFAULT 'left',
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_site_builder_v_blocks_global_presence_locales" (
  	"title" varchar,
  	"subtitle" varchar,
  	"text" varchar,
  	"button_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_site_builder_v_blocks_cta_locales" (
  	"title" varchar,
  	"subtitle" varchar,
  	"text" varchar,
  	"button_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_site_builder_v_blocks_feature_grid_features" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"icon" varchar DEFAULT 'ShieldCheck',
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_builder_v_blocks_feature_grid_features_locales" (
  	"badge" varchar,
  	"title" varchar,
  	"description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_site_builder_v_blocks_feature_grid" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"enabled" boolean DEFAULT true,
  	"anchor" varchar,
  	"button_u_r_l" varchar,
  	"tone" "enum__site_builder_v_blocks_feature_grid_tone" DEFAULT 'inherit',
  	"spacing" "enum__site_builder_v_blocks_feature_grid_spacing" DEFAULT 'inherit',
  	"alignment" "enum__site_builder_v_blocks_feature_grid_alignment" DEFAULT 'left',
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_site_builder_v_blocks_feature_grid_locales" (
  	"title" varchar,
  	"subtitle" varchar,
  	"text" varchar,
  	"button_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_site_builder_v_blocks_product_grid" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"enabled" boolean DEFAULT true,
  	"anchor" varchar,
  	"button_u_r_l" varchar,
  	"data_source_collection" "enum__site_builder_v_blocks_product_grid_data_source_collection" DEFAULT 'products',
  	"data_source_category" "enum__site_builder_v_blocks_product_grid_data_source_category" DEFAULT 'all',
  	"data_source_limit" numeric DEFAULT 6,
  	"tone" "enum__site_builder_v_blocks_product_grid_tone" DEFAULT 'inherit',
  	"spacing" "enum__site_builder_v_blocks_product_grid_spacing" DEFAULT 'inherit',
  	"alignment" "enum__site_builder_v_blocks_product_grid_alignment" DEFAULT 'left',
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_site_builder_v_blocks_product_grid_locales" (
  	"title" varchar,
  	"subtitle" varchar,
  	"text" varchar,
  	"button_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_site_builder_v_blocks_marquee" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"enabled" boolean DEFAULT true,
  	"anchor" varchar,
  	"button_u_r_l" varchar,
  	"tone" "enum__site_builder_v_blocks_marquee_tone" DEFAULT 'inherit',
  	"spacing" "enum__site_builder_v_blocks_marquee_spacing" DEFAULT 'inherit',
  	"alignment" "enum__site_builder_v_blocks_marquee_alignment" DEFAULT 'left',
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_site_builder_v_blocks_marquee_locales" (
  	"title" varchar,
  	"subtitle" varchar,
  	"text" varchar,
  	"button_label" varchar,
  	"marquee_text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_site_builder_v_blocks_lead_form" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"enabled" boolean DEFAULT true,
  	"anchor" varchar,
  	"button_u_r_l" varchar,
  	"show_company" boolean DEFAULT true,
  	"show_application" boolean DEFAULT true,
  	"show_estimated_volume" boolean DEFAULT true,
  	"tone" "enum__site_builder_v_blocks_lead_form_tone" DEFAULT 'inherit',
  	"spacing" "enum__site_builder_v_blocks_lead_form_spacing" DEFAULT 'inherit',
  	"alignment" "enum__site_builder_v_blocks_lead_form_alignment" DEFAULT 'left',
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_site_builder_v_blocks_lead_form_locales" (
  	"title" varchar,
  	"subtitle" varchar,
  	"text" varchar,
  	"button_label" varchar,
  	"form_goal" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_site_builder_v_blocks_text_locales" (
  	"title" varchar,
  	"subtitle" varchar,
  	"text" varchar,
  	"button_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_site_builder_v_blocks_image_text_locales" (
  	"title" varchar,
  	"subtitle" varchar,
  	"text" varchar,
  	"button_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_site_builder_v_blocks_image_locales" (
  	"title" varchar,
  	"subtitle" varchar,
  	"text" varchar,
  	"button_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_site_builder_v_version_navigation_children_locales" (
  	"label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_site_builder_v_version_navigation_locales" (
  	"label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_site_builder_v_locales" (
  	"version_seo_title" varchar,
  	"version_seo_description" varchar,
  	"version_seo_keywords" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  ALTER TABLE "news" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_news_v" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "news" CASCADE;
  DROP TABLE "_news_v" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_news_fk";
  
  ALTER TABLE "theme_config" ALTER COLUMN "active_template" SET DATA TYPE text;
  ALTER TABLE "theme_config" ALTER COLUMN "active_template" SET DEFAULT 'default'::text;
  DROP TYPE "public"."enum_theme_config_active_template";
  CREATE TYPE "public"."enum_theme_config_active_template" AS ENUM('default', 'dark-tech', 'minimal', 'chip-atlas', 'automotive');
  ALTER TABLE "theme_config" ALTER COLUMN "active_template" SET DEFAULT 'default'::"public"."enum_theme_config_active_template";
  ALTER TABLE "theme_config" ALTER COLUMN "active_template" SET DATA TYPE "public"."enum_theme_config_active_template" USING "active_template"::"public"."enum_theme_config_active_template";
  ALTER TABLE "site_builder" ALTER COLUMN "template" SET DATA TYPE text;
  ALTER TABLE "site_builder" ALTER COLUMN "template" SET DEFAULT 'inherit'::text;
  DROP TYPE "public"."enum_site_builder_template";
  CREATE TYPE "public"."enum_site_builder_template" AS ENUM('inherit', 'chip-atlas', 'dark-tech', 'default', 'minimal');
  ALTER TABLE "site_builder" ALTER COLUMN "template" SET DEFAULT 'inherit'::"public"."enum_site_builder_template";
  ALTER TABLE "site_builder" ALTER COLUMN "template" SET DATA TYPE "public"."enum_site_builder_template" USING "template"::"public"."enum_site_builder_template";
  ALTER TABLE "_site_builder_v" ALTER COLUMN "version_template" SET DATA TYPE text;
  ALTER TABLE "_site_builder_v" ALTER COLUMN "version_template" SET DEFAULT 'inherit'::text;
  DROP TYPE "public"."enum__site_builder_v_version_template";
  CREATE TYPE "public"."enum__site_builder_v_version_template" AS ENUM('inherit', 'chip-atlas', 'dark-tech', 'default', 'minimal');
  ALTER TABLE "_site_builder_v" ALTER COLUMN "version_template" SET DEFAULT 'inherit'::"public"."enum__site_builder_v_version_template";
  ALTER TABLE "_site_builder_v" ALTER COLUMN "version_template" SET DATA TYPE "public"."enum__site_builder_v_version_template" USING "version_template"::"public"."enum__site_builder_v_version_template";
  DROP INDEX "payload_locked_documents_rels_news_id_idx";
  ALTER TABLE "leads" ALTER COLUMN "company_name" DROP NOT NULL;
  ALTER TABLE "leads" ALTER COLUMN "application" DROP NOT NULL;
  ALTER TABLE "site_builder_blocks_hero" ALTER COLUMN "button_u_r_l" SET DEFAULT '/applications/industrial-pc';
  ALTER TABLE "site_builder" ALTER COLUMN "enabled" SET DEFAULT true;
  ALTER TABLE "_site_builder_v_blocks_hero" ALTER COLUMN "button_u_r_l" SET DEFAULT '/applications/industrial-pc';
  ALTER TABLE "_site_builder_v" ALTER COLUMN "version_enabled" SET DEFAULT true;
  ALTER TABLE "products" ADD COLUMN "sort_order" numeric DEFAULT 0;
  ALTER TABLE "_products_v" ADD COLUMN "version_sort_order" numeric DEFAULT 0;
  ALTER TABLE "series" ADD COLUMN "sort_order" numeric DEFAULT 0;
  ALTER TABLE "series" ADD COLUMN "hero_image_id" integer;
  ALTER TABLE "_series_v" ADD COLUMN "version_sort_order" numeric DEFAULT 0;
  ALTER TABLE "_series_v" ADD COLUMN "version_hero_image_id" integer;
  ALTER TABLE "media" ADD COLUMN "project_category" "enum_media_project_category" DEFAULT 'applications';
  ALTER TABLE "media" ADD COLUMN "media_type" "enum_media_media_type" DEFAULT 'image';
  ALTER TABLE "media" ADD COLUMN "project_usage" varchar;
  ALTER TABLE "media" ADD COLUMN "resolution" varchar;
  ALTER TABLE "media" ADD COLUMN "aspect_ratio" varchar;
  ALTER TABLE "media" ADD COLUMN "filesize_formatted" varchar;
  ALTER TABLE "media" ADD COLUMN "duration" varchar;
  ALTER TABLE "media" ADD COLUMN "video_codec" varchar;
  ALTER TABLE "media" ADD COLUMN "video_bitrate" varchar;
  ALTER TABLE "media" ADD COLUMN "audio_channels" varchar;
  ALTER TABLE "media" ADD COLUMN "spec_compliance" varchar;
  ALTER TABLE "documents_rels" ADD COLUMN "series_id" integer;
  ALTER TABLE "_documents_v_rels" ADD COLUMN "series_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "cross_brand_parts_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "part_records_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "part_queries_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "posts_id" integer;
  ALTER TABLE "site_settings" ADD COLUMN "hero_cta_href" varchar DEFAULT '/applications/industrial-pc';
  ALTER TABLE "site_settings" ADD COLUMN "hero_secondary_cta_href" varchar DEFAULT '/inquiry';
  ALTER TABLE "site_settings" ADD COLUMN "gtm_id" varchar;
  ALTER TABLE "site_settings" ADD COLUMN "ga4_id" varchar;
  ALTER TABLE "_site_settings_v" ADD COLUMN "version_hero_cta_href" varchar DEFAULT '/applications/industrial-pc';
  ALTER TABLE "_site_settings_v" ADD COLUMN "version_hero_secondary_cta_href" varchar DEFAULT '/inquiry';
  ALTER TABLE "_site_settings_v" ADD COLUMN "version_gtm_id" varchar;
  ALTER TABLE "_site_settings_v" ADD COLUMN "version_ga4_id" varchar;
  ALTER TABLE "site_builder_blocks_hero" ADD COLUMN "secondary_button_u_r_l" varchar DEFAULT '/inquiry';
  ALTER TABLE "site_builder_blocks_products" ADD COLUMN "data_source_collection" "enum_site_builder_blocks_products_data_source_collection" DEFAULT 'products';
  ALTER TABLE "site_builder_blocks_products" ADD COLUMN "data_source_category" "enum_site_builder_blocks_products_data_source_category" DEFAULT 'all';
  ALTER TABLE "site_builder_blocks_products" ADD COLUMN "data_source_limit" numeric DEFAULT 6;
  ALTER TABLE "site_builder" ADD COLUMN "og_image_id" integer;
  ALTER TABLE "_site_builder_v_blocks_hero" ADD COLUMN "secondary_button_u_r_l" varchar DEFAULT '/inquiry';
  ALTER TABLE "_site_builder_v_blocks_products" ADD COLUMN "data_source_collection" "enum__site_builder_v_blocks_products_data_source_collection" DEFAULT 'products';
  ALTER TABLE "_site_builder_v_blocks_products" ADD COLUMN "data_source_category" "enum__site_builder_v_blocks_products_data_source_category" DEFAULT 'all';
  ALTER TABLE "_site_builder_v_blocks_products" ADD COLUMN "data_source_limit" numeric DEFAULT 6;
  ALTER TABLE "_site_builder_v" ADD COLUMN "version_og_image_id" integer;
  ALTER TABLE "_site_builder_v" ADD COLUMN "snapshot" boolean;
  ALTER TABLE "_site_builder_v" ADD COLUMN "published_locale" "enum__site_builder_v_published_locale";
  ALTER TABLE "products_locales" ADD CONSTRAINT "products_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_products_v_locales" ADD CONSTRAINT "_products_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_products_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cross_brand_parts_applications" ADD CONSTRAINT "cross_brand_parts_applications_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."cross_brand_parts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_cross_brand_parts_v_version_applications" ADD CONSTRAINT "_cross_brand_parts_v_version_applications_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_cross_brand_parts_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_cross_brand_parts_v" ADD CONSTRAINT "_cross_brand_parts_v_parent_id_cross_brand_parts_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."cross_brand_parts"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "part_records" ADD CONSTRAINT "part_records_series_id_series_id_fk" FOREIGN KEY ("series_id") REFERENCES "public"."series"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "part_records" ADD CONSTRAINT "part_records_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "part_records_rels" ADD CONSTRAINT "part_records_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."part_records"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "part_records_rels" ADD CONSTRAINT "part_records_rels_documents_fk" FOREIGN KEY ("documents_id") REFERENCES "public"."documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "part_queries" ADD CONSTRAINT "part_queries_lead_id_leads_id_fk" FOREIGN KEY ("lead_id") REFERENCES "public"."leads"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "series_advantages" ADD CONSTRAINT "series_advantages_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."series"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "series_advantages_locales" ADD CONSTRAINT "series_advantages_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."series_advantages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "series_features" ADD CONSTRAINT "series_features_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."series"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "series_features_locales" ADD CONSTRAINT "series_features_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."series_features"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "series_applications" ADD CONSTRAINT "series_applications_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."series"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "series_applications_locales" ADD CONSTRAINT "series_applications_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."series_applications"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "series_platforms" ADD CONSTRAINT "series_platforms_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."series"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "series_platforms_locales" ADD CONSTRAINT "series_platforms_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."series_platforms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "series_table_columns" ADD CONSTRAINT "series_table_columns_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."series"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "series_table_columns_locales" ADD CONSTRAINT "series_table_columns_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."series_table_columns"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "series_locales" ADD CONSTRAINT "series_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."series"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_series_v_version_advantages" ADD CONSTRAINT "_series_v_version_advantages_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_series_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_series_v_version_advantages_locales" ADD CONSTRAINT "_series_v_version_advantages_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_series_v_version_advantages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_series_v_version_features" ADD CONSTRAINT "_series_v_version_features_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_series_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_series_v_version_features_locales" ADD CONSTRAINT "_series_v_version_features_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_series_v_version_features"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_series_v_version_applications" ADD CONSTRAINT "_series_v_version_applications_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_series_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_series_v_version_applications_locales" ADD CONSTRAINT "_series_v_version_applications_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_series_v_version_applications"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_series_v_version_platforms" ADD CONSTRAINT "_series_v_version_platforms_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_series_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_series_v_version_platforms_locales" ADD CONSTRAINT "_series_v_version_platforms_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_series_v_version_platforms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_series_v_version_table_columns" ADD CONSTRAINT "_series_v_version_table_columns_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_series_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_series_v_version_table_columns_locales" ADD CONSTRAINT "_series_v_version_table_columns_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_series_v_version_table_columns"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_series_v_locales" ADD CONSTRAINT "_series_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_series_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "media_locales" ADD CONSTRAINT "media_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "documents_locales" ADD CONSTRAINT "documents_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_documents_v_locales" ADD CONSTRAINT "_documents_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_documents_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "applications_needs_locales" ADD CONSTRAINT "applications_needs_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."applications_needs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "applications_locales" ADD CONSTRAINT "applications_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."applications"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_applications_v_version_needs_locales" ADD CONSTRAINT "_applications_v_version_needs_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_applications_v_version_needs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_applications_v_locales" ADD CONSTRAINT "_applications_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_applications_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "posts" ADD CONSTRAINT "posts_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "posts_locales" ADD CONSTRAINT "posts_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_v" ADD CONSTRAINT "_posts_v_parent_id_posts_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."posts"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_posts_v" ADD CONSTRAINT "_posts_v_version_image_id_media_id_fk" FOREIGN KEY ("version_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_posts_v_locales" ADD CONSTRAINT "_posts_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_posts_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings_hero_slides" ADD CONSTRAINT "site_settings_hero_slides_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings_hero_slides_locales" ADD CONSTRAINT "site_settings_hero_slides_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings_hero_slides"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings_locales" ADD CONSTRAINT "site_settings_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_settings_v_version_hero_slides" ADD CONSTRAINT "_site_settings_v_version_hero_slides_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_settings_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_settings_v_version_hero_slides_locales" ADD CONSTRAINT "_site_settings_v_version_hero_slides_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_settings_v_version_hero_slides"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_settings_v_locales" ADD CONSTRAINT "_site_settings_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_settings_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_builder_blocks_hero_slides" ADD CONSTRAINT "site_builder_blocks_hero_slides_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_builder_blocks_hero"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_builder_blocks_hero_slides_locales" ADD CONSTRAINT "site_builder_blocks_hero_slides_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_builder_blocks_hero_slides"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_builder_blocks_hero_locales" ADD CONSTRAINT "site_builder_blocks_hero_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_builder_blocks_hero"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_builder_blocks_stats" ADD CONSTRAINT "site_builder_blocks_stats_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_builder"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_builder_blocks_stats_locales" ADD CONSTRAINT "site_builder_blocks_stats_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_builder_blocks_stats"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_builder_blocks_products_locales" ADD CONSTRAINT "site_builder_blocks_products_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_builder_blocks_products"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_builder_blocks_applications_locales" ADD CONSTRAINT "site_builder_blocks_applications_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_builder_blocks_applications"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_builder_blocks_technology_locales" ADD CONSTRAINT "site_builder_blocks_technology_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_builder_blocks_technology"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_builder_blocks_process_locales" ADD CONSTRAINT "site_builder_blocks_process_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_builder_blocks_process"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_builder_blocks_news_locales" ADD CONSTRAINT "site_builder_blocks_news_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_builder_blocks_news"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_builder_blocks_global_presence" ADD CONSTRAINT "site_builder_blocks_global_presence_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_builder"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_builder_blocks_global_presence_locales" ADD CONSTRAINT "site_builder_blocks_global_presence_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_builder_blocks_global_presence"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_builder_blocks_cta_locales" ADD CONSTRAINT "site_builder_blocks_cta_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_builder_blocks_cta"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_builder_blocks_feature_grid_features" ADD CONSTRAINT "site_builder_blocks_feature_grid_features_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_builder_blocks_feature_grid"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_builder_blocks_feature_grid_features_locales" ADD CONSTRAINT "site_builder_blocks_feature_grid_features_locales_parent__fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_builder_blocks_feature_grid_features"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_builder_blocks_feature_grid" ADD CONSTRAINT "site_builder_blocks_feature_grid_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_builder"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_builder_blocks_feature_grid_locales" ADD CONSTRAINT "site_builder_blocks_feature_grid_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_builder_blocks_feature_grid"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_builder_blocks_product_grid" ADD CONSTRAINT "site_builder_blocks_product_grid_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_builder"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_builder_blocks_product_grid_locales" ADD CONSTRAINT "site_builder_blocks_product_grid_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_builder_blocks_product_grid"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_builder_blocks_marquee" ADD CONSTRAINT "site_builder_blocks_marquee_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_builder"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_builder_blocks_marquee_locales" ADD CONSTRAINT "site_builder_blocks_marquee_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_builder_blocks_marquee"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_builder_blocks_lead_form" ADD CONSTRAINT "site_builder_blocks_lead_form_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_builder"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_builder_blocks_lead_form_locales" ADD CONSTRAINT "site_builder_blocks_lead_form_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_builder_blocks_lead_form"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_builder_blocks_text_locales" ADD CONSTRAINT "site_builder_blocks_text_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_builder_blocks_text"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_builder_blocks_image_text_locales" ADD CONSTRAINT "site_builder_blocks_image_text_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_builder_blocks_image_text"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_builder_blocks_image_locales" ADD CONSTRAINT "site_builder_blocks_image_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_builder_blocks_image"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_builder_navigation_children_locales" ADD CONSTRAINT "site_builder_navigation_children_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_builder_navigation_children"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_builder_navigation_locales" ADD CONSTRAINT "site_builder_navigation_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_builder_navigation"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_builder_locales" ADD CONSTRAINT "site_builder_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_builder"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_builder_v_blocks_hero_slides" ADD CONSTRAINT "_site_builder_v_blocks_hero_slides_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_builder_v_blocks_hero"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_builder_v_blocks_hero_slides_locales" ADD CONSTRAINT "_site_builder_v_blocks_hero_slides_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_builder_v_blocks_hero_slides"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_builder_v_blocks_hero_locales" ADD CONSTRAINT "_site_builder_v_blocks_hero_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_builder_v_blocks_hero"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_builder_v_blocks_stats" ADD CONSTRAINT "_site_builder_v_blocks_stats_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_builder_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_builder_v_blocks_stats_locales" ADD CONSTRAINT "_site_builder_v_blocks_stats_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_builder_v_blocks_stats"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_builder_v_blocks_products_locales" ADD CONSTRAINT "_site_builder_v_blocks_products_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_builder_v_blocks_products"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_builder_v_blocks_applications_locales" ADD CONSTRAINT "_site_builder_v_blocks_applications_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_builder_v_blocks_applications"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_builder_v_blocks_technology_locales" ADD CONSTRAINT "_site_builder_v_blocks_technology_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_builder_v_blocks_technology"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_builder_v_blocks_process_locales" ADD CONSTRAINT "_site_builder_v_blocks_process_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_builder_v_blocks_process"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_builder_v_blocks_news_locales" ADD CONSTRAINT "_site_builder_v_blocks_news_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_builder_v_blocks_news"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_builder_v_blocks_global_presence" ADD CONSTRAINT "_site_builder_v_blocks_global_presence_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_builder_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_builder_v_blocks_global_presence_locales" ADD CONSTRAINT "_site_builder_v_blocks_global_presence_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_builder_v_blocks_global_presence"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_builder_v_blocks_cta_locales" ADD CONSTRAINT "_site_builder_v_blocks_cta_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_builder_v_blocks_cta"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_builder_v_blocks_feature_grid_features" ADD CONSTRAINT "_site_builder_v_blocks_feature_grid_features_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_builder_v_blocks_feature_grid"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_builder_v_blocks_feature_grid_features_locales" ADD CONSTRAINT "_site_builder_v_blocks_feature_grid_features_locales_pare_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_builder_v_blocks_feature_grid_features"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_builder_v_blocks_feature_grid" ADD CONSTRAINT "_site_builder_v_blocks_feature_grid_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_builder_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_builder_v_blocks_feature_grid_locales" ADD CONSTRAINT "_site_builder_v_blocks_feature_grid_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_builder_v_blocks_feature_grid"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_builder_v_blocks_product_grid" ADD CONSTRAINT "_site_builder_v_blocks_product_grid_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_builder_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_builder_v_blocks_product_grid_locales" ADD CONSTRAINT "_site_builder_v_blocks_product_grid_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_builder_v_blocks_product_grid"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_builder_v_blocks_marquee" ADD CONSTRAINT "_site_builder_v_blocks_marquee_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_builder_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_builder_v_blocks_marquee_locales" ADD CONSTRAINT "_site_builder_v_blocks_marquee_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_builder_v_blocks_marquee"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_builder_v_blocks_lead_form" ADD CONSTRAINT "_site_builder_v_blocks_lead_form_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_builder_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_builder_v_blocks_lead_form_locales" ADD CONSTRAINT "_site_builder_v_blocks_lead_form_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_builder_v_blocks_lead_form"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_builder_v_blocks_text_locales" ADD CONSTRAINT "_site_builder_v_blocks_text_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_builder_v_blocks_text"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_builder_v_blocks_image_text_locales" ADD CONSTRAINT "_site_builder_v_blocks_image_text_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_builder_v_blocks_image_text"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_builder_v_blocks_image_locales" ADD CONSTRAINT "_site_builder_v_blocks_image_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_builder_v_blocks_image"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_builder_v_version_navigation_children_locales" ADD CONSTRAINT "_site_builder_v_version_navigation_children_locales_paren_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_builder_v_version_navigation_children"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_builder_v_version_navigation_locales" ADD CONSTRAINT "_site_builder_v_version_navigation_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_builder_v_version_navigation"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_builder_v_locales" ADD CONSTRAINT "_site_builder_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_builder_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE UNIQUE INDEX "products_locales_locale_parent_id_unique" ON "products_locales" USING btree ("_locale","_parent_id");
  CREATE UNIQUE INDEX "_products_v_locales_locale_parent_id_unique" ON "_products_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "cross_brand_parts_applications_order_idx" ON "cross_brand_parts_applications" USING btree ("order");
  CREATE INDEX "cross_brand_parts_applications_parent_idx" ON "cross_brand_parts_applications" USING btree ("parent_id");
  CREATE INDEX "cross_brand_parts_publication_status_idx" ON "cross_brand_parts" USING btree ("publication_status");
  CREATE INDEX "cross_brand_parts_brand_idx" ON "cross_brand_parts" USING btree ("brand");
  CREATE INDEX "cross_brand_parts_model_number_idx" ON "cross_brand_parts" USING btree ("model_number");
  CREATE UNIQUE INDEX "cross_brand_parts_normalized_key_idx" ON "cross_brand_parts" USING btree ("normalized_key");
  CREATE INDEX "cross_brand_parts_category_idx" ON "cross_brand_parts" USING btree ("category");
  CREATE INDEX "cross_brand_parts_verified_idx" ON "cross_brand_parts" USING btree ("verified");
  CREATE INDEX "cross_brand_parts_updated_at_idx" ON "cross_brand_parts" USING btree ("updated_at");
  CREATE INDEX "cross_brand_parts_created_at_idx" ON "cross_brand_parts" USING btree ("created_at");
  CREATE INDEX "_cross_brand_parts_v_version_applications_order_idx" ON "_cross_brand_parts_v_version_applications" USING btree ("order");
  CREATE INDEX "_cross_brand_parts_v_version_applications_parent_idx" ON "_cross_brand_parts_v_version_applications" USING btree ("parent_id");
  CREATE INDEX "_cross_brand_parts_v_parent_idx" ON "_cross_brand_parts_v" USING btree ("parent_id");
  CREATE INDEX "_cross_brand_parts_v_version_version_publication_status_idx" ON "_cross_brand_parts_v" USING btree ("version_publication_status");
  CREATE INDEX "_cross_brand_parts_v_version_version_brand_idx" ON "_cross_brand_parts_v" USING btree ("version_brand");
  CREATE INDEX "_cross_brand_parts_v_version_version_model_number_idx" ON "_cross_brand_parts_v" USING btree ("version_model_number");
  CREATE INDEX "_cross_brand_parts_v_version_version_normalized_key_idx" ON "_cross_brand_parts_v" USING btree ("version_normalized_key");
  CREATE INDEX "_cross_brand_parts_v_version_version_category_idx" ON "_cross_brand_parts_v" USING btree ("version_category");
  CREATE INDEX "_cross_brand_parts_v_version_version_verified_idx" ON "_cross_brand_parts_v" USING btree ("version_verified");
  CREATE INDEX "_cross_brand_parts_v_version_version_updated_at_idx" ON "_cross_brand_parts_v" USING btree ("version_updated_at");
  CREATE INDEX "_cross_brand_parts_v_version_version_created_at_idx" ON "_cross_brand_parts_v" USING btree ("version_created_at");
  CREATE INDEX "_cross_brand_parts_v_created_at_idx" ON "_cross_brand_parts_v" USING btree ("created_at");
  CREATE INDEX "_cross_brand_parts_v_updated_at_idx" ON "_cross_brand_parts_v" USING btree ("updated_at");
  CREATE INDEX "part_records_publication_status_idx" ON "part_records" USING btree ("publication_status");
  CREATE INDEX "part_records_brand_idx" ON "part_records" USING btree ("brand");
  CREATE INDEX "part_records_model_number_idx" ON "part_records" USING btree ("model_number");
  CREATE UNIQUE INDEX "part_records_normalized_key_idx" ON "part_records" USING btree ("normalized_key");
  CREATE INDEX "part_records_category_idx" ON "part_records" USING btree ("category");
  CREATE INDEX "part_records_verdict_idx" ON "part_records" USING btree ("verdict");
  CREATE INDEX "part_records_series_idx" ON "part_records" USING btree ("series_id");
  CREATE INDEX "part_records_product_idx" ON "part_records" USING btree ("product_id");
  CREATE INDEX "part_records_verified_idx" ON "part_records" USING btree ("verified");
  CREATE INDEX "part_records_updated_at_idx" ON "part_records" USING btree ("updated_at");
  CREATE INDEX "part_records_created_at_idx" ON "part_records" USING btree ("created_at");
  CREATE INDEX "part_records_rels_order_idx" ON "part_records_rels" USING btree ("order");
  CREATE INDEX "part_records_rels_parent_idx" ON "part_records_rels" USING btree ("parent_id");
  CREATE INDEX "part_records_rels_path_idx" ON "part_records_rels" USING btree ("path");
  CREATE INDEX "part_records_rels_documents_id_idx" ON "part_records_rels" USING btree ("documents_id");
  CREATE INDEX "part_queries_lead_idx" ON "part_queries" USING btree ("lead_id");
  CREATE UNIQUE INDEX "part_queries_submission_id_idx" ON "part_queries" USING btree ("submission_id");
  CREATE INDEX "part_queries_updated_at_idx" ON "part_queries" USING btree ("updated_at");
  CREATE INDEX "part_queries_created_at_idx" ON "part_queries" USING btree ("created_at");
  CREATE UNIQUE INDEX "part_queries_filename_idx" ON "part_queries" USING btree ("filename");
  CREATE INDEX "series_advantages_order_idx" ON "series_advantages" USING btree ("_order");
  CREATE INDEX "series_advantages_parent_id_idx" ON "series_advantages" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "series_advantages_locales_locale_parent_id_unique" ON "series_advantages_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "series_features_order_idx" ON "series_features" USING btree ("_order");
  CREATE INDEX "series_features_parent_id_idx" ON "series_features" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "series_features_locales_locale_parent_id_unique" ON "series_features_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "series_applications_order_idx" ON "series_applications" USING btree ("_order");
  CREATE INDEX "series_applications_parent_id_idx" ON "series_applications" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "series_applications_locales_locale_parent_id_unique" ON "series_applications_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "series_platforms_order_idx" ON "series_platforms" USING btree ("_order");
  CREATE INDEX "series_platforms_parent_id_idx" ON "series_platforms" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "series_platforms_locales_locale_parent_id_unique" ON "series_platforms_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "series_table_columns_order_idx" ON "series_table_columns" USING btree ("_order");
  CREATE INDEX "series_table_columns_parent_id_idx" ON "series_table_columns" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "series_table_columns_locales_locale_parent_id_unique" ON "series_table_columns_locales" USING btree ("_locale","_parent_id");
  CREATE UNIQUE INDEX "series_locales_locale_parent_id_unique" ON "series_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_series_v_version_advantages_order_idx" ON "_series_v_version_advantages" USING btree ("_order");
  CREATE INDEX "_series_v_version_advantages_parent_id_idx" ON "_series_v_version_advantages" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_series_v_version_advantages_locales_locale_parent_id_unique" ON "_series_v_version_advantages_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_series_v_version_features_order_idx" ON "_series_v_version_features" USING btree ("_order");
  CREATE INDEX "_series_v_version_features_parent_id_idx" ON "_series_v_version_features" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_series_v_version_features_locales_locale_parent_id_unique" ON "_series_v_version_features_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_series_v_version_applications_order_idx" ON "_series_v_version_applications" USING btree ("_order");
  CREATE INDEX "_series_v_version_applications_parent_id_idx" ON "_series_v_version_applications" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_series_v_version_applications_locales_locale_parent_id_uniq" ON "_series_v_version_applications_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_series_v_version_platforms_order_idx" ON "_series_v_version_platforms" USING btree ("_order");
  CREATE INDEX "_series_v_version_platforms_parent_id_idx" ON "_series_v_version_platforms" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_series_v_version_platforms_locales_locale_parent_id_unique" ON "_series_v_version_platforms_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_series_v_version_table_columns_order_idx" ON "_series_v_version_table_columns" USING btree ("_order");
  CREATE INDEX "_series_v_version_table_columns_parent_id_idx" ON "_series_v_version_table_columns" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_series_v_version_table_columns_locales_locale_parent_id_uni" ON "_series_v_version_table_columns_locales" USING btree ("_locale","_parent_id");
  CREATE UNIQUE INDEX "_series_v_locales_locale_parent_id_unique" ON "_series_v_locales" USING btree ("_locale","_parent_id");
  CREATE UNIQUE INDEX "media_locales_locale_parent_id_unique" ON "media_locales" USING btree ("_locale","_parent_id");
  CREATE UNIQUE INDEX "documents_locales_locale_parent_id_unique" ON "documents_locales" USING btree ("_locale","_parent_id");
  CREATE UNIQUE INDEX "_documents_v_locales_locale_parent_id_unique" ON "_documents_v_locales" USING btree ("_locale","_parent_id");
  CREATE UNIQUE INDEX "applications_needs_locales_locale_parent_id_unique" ON "applications_needs_locales" USING btree ("_locale","_parent_id");
  CREATE UNIQUE INDEX "applications_locales_locale_parent_id_unique" ON "applications_locales" USING btree ("_locale","_parent_id");
  CREATE UNIQUE INDEX "_applications_v_version_needs_locales_locale_parent_id_uniqu" ON "_applications_v_version_needs_locales" USING btree ("_locale","_parent_id");
  CREATE UNIQUE INDEX "_applications_v_locales_locale_parent_id_unique" ON "_applications_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "posts__order_idx" ON "posts" USING btree ("_order");
  CREATE INDEX "posts_image_idx" ON "posts" USING btree ("image_id");
  CREATE INDEX "posts_publication_status_idx" ON "posts" USING btree ("publication_status");
  CREATE UNIQUE INDEX "posts_slug_idx" ON "posts" USING btree ("slug");
  CREATE INDEX "posts_updated_at_idx" ON "posts" USING btree ("updated_at");
  CREATE INDEX "posts_created_at_idx" ON "posts" USING btree ("created_at");
  CREATE UNIQUE INDEX "posts_locales_locale_parent_id_unique" ON "posts_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_posts_v_parent_idx" ON "_posts_v" USING btree ("parent_id");
  CREATE INDEX "_posts_v_version_version__order_idx" ON "_posts_v" USING btree ("version__order");
  CREATE INDEX "_posts_v_version_version_image_idx" ON "_posts_v" USING btree ("version_image_id");
  CREATE INDEX "_posts_v_version_version_publication_status_idx" ON "_posts_v" USING btree ("version_publication_status");
  CREATE INDEX "_posts_v_version_version_slug_idx" ON "_posts_v" USING btree ("version_slug");
  CREATE INDEX "_posts_v_version_version_updated_at_idx" ON "_posts_v" USING btree ("version_updated_at");
  CREATE INDEX "_posts_v_version_version_created_at_idx" ON "_posts_v" USING btree ("version_created_at");
  CREATE INDEX "_posts_v_created_at_idx" ON "_posts_v" USING btree ("created_at");
  CREATE INDEX "_posts_v_updated_at_idx" ON "_posts_v" USING btree ("updated_at");
  CREATE UNIQUE INDEX "_posts_v_locales_locale_parent_id_unique" ON "_posts_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "site_settings_hero_slides_order_idx" ON "site_settings_hero_slides" USING btree ("_order");
  CREATE INDEX "site_settings_hero_slides_parent_id_idx" ON "site_settings_hero_slides" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "site_settings_hero_slides_locales_locale_parent_id_unique" ON "site_settings_hero_slides_locales" USING btree ("_locale","_parent_id");
  CREATE UNIQUE INDEX "site_settings_locales_locale_parent_id_unique" ON "site_settings_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_site_settings_v_version_hero_slides_order_idx" ON "_site_settings_v_version_hero_slides" USING btree ("_order");
  CREATE INDEX "_site_settings_v_version_hero_slides_parent_id_idx" ON "_site_settings_v_version_hero_slides" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_site_settings_v_version_hero_slides_locales_locale_parent_i" ON "_site_settings_v_version_hero_slides_locales" USING btree ("_locale","_parent_id");
  CREATE UNIQUE INDEX "_site_settings_v_locales_locale_parent_id_unique" ON "_site_settings_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "site_builder_blocks_hero_slides_order_idx" ON "site_builder_blocks_hero_slides" USING btree ("_order");
  CREATE INDEX "site_builder_blocks_hero_slides_parent_id_idx" ON "site_builder_blocks_hero_slides" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "site_builder_blocks_hero_slides_locales_locale_parent_id_uni" ON "site_builder_blocks_hero_slides_locales" USING btree ("_locale","_parent_id");
  CREATE UNIQUE INDEX "site_builder_blocks_hero_locales_locale_parent_id_unique" ON "site_builder_blocks_hero_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "site_builder_blocks_stats_order_idx" ON "site_builder_blocks_stats" USING btree ("_order");
  CREATE INDEX "site_builder_blocks_stats_parent_id_idx" ON "site_builder_blocks_stats" USING btree ("_parent_id");
  CREATE INDEX "site_builder_blocks_stats_path_idx" ON "site_builder_blocks_stats" USING btree ("_path");
  CREATE UNIQUE INDEX "site_builder_blocks_stats_locales_locale_parent_id_unique" ON "site_builder_blocks_stats_locales" USING btree ("_locale","_parent_id");
  CREATE UNIQUE INDEX "site_builder_blocks_products_locales_locale_parent_id_unique" ON "site_builder_blocks_products_locales" USING btree ("_locale","_parent_id");
  CREATE UNIQUE INDEX "site_builder_blocks_applications_locales_locale_parent_id_un" ON "site_builder_blocks_applications_locales" USING btree ("_locale","_parent_id");
  CREATE UNIQUE INDEX "site_builder_blocks_technology_locales_locale_parent_id_uniq" ON "site_builder_blocks_technology_locales" USING btree ("_locale","_parent_id");
  CREATE UNIQUE INDEX "site_builder_blocks_process_locales_locale_parent_id_unique" ON "site_builder_blocks_process_locales" USING btree ("_locale","_parent_id");
  CREATE UNIQUE INDEX "site_builder_blocks_news_locales_locale_parent_id_unique" ON "site_builder_blocks_news_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "site_builder_blocks_global_presence_order_idx" ON "site_builder_blocks_global_presence" USING btree ("_order");
  CREATE INDEX "site_builder_blocks_global_presence_parent_id_idx" ON "site_builder_blocks_global_presence" USING btree ("_parent_id");
  CREATE INDEX "site_builder_blocks_global_presence_path_idx" ON "site_builder_blocks_global_presence" USING btree ("_path");
  CREATE UNIQUE INDEX "site_builder_blocks_global_presence_locales_locale_parent_id" ON "site_builder_blocks_global_presence_locales" USING btree ("_locale","_parent_id");
  CREATE UNIQUE INDEX "site_builder_blocks_cta_locales_locale_parent_id_unique" ON "site_builder_blocks_cta_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "site_builder_blocks_feature_grid_features_order_idx" ON "site_builder_blocks_feature_grid_features" USING btree ("_order");
  CREATE INDEX "site_builder_blocks_feature_grid_features_parent_id_idx" ON "site_builder_blocks_feature_grid_features" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "site_builder_blocks_feature_grid_features_locales_locale_par" ON "site_builder_blocks_feature_grid_features_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "site_builder_blocks_feature_grid_order_idx" ON "site_builder_blocks_feature_grid" USING btree ("_order");
  CREATE INDEX "site_builder_blocks_feature_grid_parent_id_idx" ON "site_builder_blocks_feature_grid" USING btree ("_parent_id");
  CREATE INDEX "site_builder_blocks_feature_grid_path_idx" ON "site_builder_blocks_feature_grid" USING btree ("_path");
  CREATE UNIQUE INDEX "site_builder_blocks_feature_grid_locales_locale_parent_id_un" ON "site_builder_blocks_feature_grid_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "site_builder_blocks_product_grid_order_idx" ON "site_builder_blocks_product_grid" USING btree ("_order");
  CREATE INDEX "site_builder_blocks_product_grid_parent_id_idx" ON "site_builder_blocks_product_grid" USING btree ("_parent_id");
  CREATE INDEX "site_builder_blocks_product_grid_path_idx" ON "site_builder_blocks_product_grid" USING btree ("_path");
  CREATE UNIQUE INDEX "site_builder_blocks_product_grid_locales_locale_parent_id_un" ON "site_builder_blocks_product_grid_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "site_builder_blocks_marquee_order_idx" ON "site_builder_blocks_marquee" USING btree ("_order");
  CREATE INDEX "site_builder_blocks_marquee_parent_id_idx" ON "site_builder_blocks_marquee" USING btree ("_parent_id");
  CREATE INDEX "site_builder_blocks_marquee_path_idx" ON "site_builder_blocks_marquee" USING btree ("_path");
  CREATE UNIQUE INDEX "site_builder_blocks_marquee_locales_locale_parent_id_unique" ON "site_builder_blocks_marquee_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "site_builder_blocks_lead_form_order_idx" ON "site_builder_blocks_lead_form" USING btree ("_order");
  CREATE INDEX "site_builder_blocks_lead_form_parent_id_idx" ON "site_builder_blocks_lead_form" USING btree ("_parent_id");
  CREATE INDEX "site_builder_blocks_lead_form_path_idx" ON "site_builder_blocks_lead_form" USING btree ("_path");
  CREATE UNIQUE INDEX "site_builder_blocks_lead_form_locales_locale_parent_id_uniqu" ON "site_builder_blocks_lead_form_locales" USING btree ("_locale","_parent_id");
  CREATE UNIQUE INDEX "site_builder_blocks_text_locales_locale_parent_id_unique" ON "site_builder_blocks_text_locales" USING btree ("_locale","_parent_id");
  CREATE UNIQUE INDEX "site_builder_blocks_image_text_locales_locale_parent_id_uniq" ON "site_builder_blocks_image_text_locales" USING btree ("_locale","_parent_id");
  CREATE UNIQUE INDEX "site_builder_blocks_image_locales_locale_parent_id_unique" ON "site_builder_blocks_image_locales" USING btree ("_locale","_parent_id");
  CREATE UNIQUE INDEX "site_builder_navigation_children_locales_locale_parent_id_un" ON "site_builder_navigation_children_locales" USING btree ("_locale","_parent_id");
  CREATE UNIQUE INDEX "site_builder_navigation_locales_locale_parent_id_unique" ON "site_builder_navigation_locales" USING btree ("_locale","_parent_id");
  CREATE UNIQUE INDEX "site_builder_locales_locale_parent_id_unique" ON "site_builder_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_site_builder_v_blocks_hero_slides_order_idx" ON "_site_builder_v_blocks_hero_slides" USING btree ("_order");
  CREATE INDEX "_site_builder_v_blocks_hero_slides_parent_id_idx" ON "_site_builder_v_blocks_hero_slides" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_site_builder_v_blocks_hero_slides_locales_locale_parent_id_" ON "_site_builder_v_blocks_hero_slides_locales" USING btree ("_locale","_parent_id");
  CREATE UNIQUE INDEX "_site_builder_v_blocks_hero_locales_locale_parent_id_unique" ON "_site_builder_v_blocks_hero_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_site_builder_v_blocks_stats_order_idx" ON "_site_builder_v_blocks_stats" USING btree ("_order");
  CREATE INDEX "_site_builder_v_blocks_stats_parent_id_idx" ON "_site_builder_v_blocks_stats" USING btree ("_parent_id");
  CREATE INDEX "_site_builder_v_blocks_stats_path_idx" ON "_site_builder_v_blocks_stats" USING btree ("_path");
  CREATE UNIQUE INDEX "_site_builder_v_blocks_stats_locales_locale_parent_id_unique" ON "_site_builder_v_blocks_stats_locales" USING btree ("_locale","_parent_id");
  CREATE UNIQUE INDEX "_site_builder_v_blocks_products_locales_locale_parent_id_uni" ON "_site_builder_v_blocks_products_locales" USING btree ("_locale","_parent_id");
  CREATE UNIQUE INDEX "_site_builder_v_blocks_applications_locales_locale_parent_id" ON "_site_builder_v_blocks_applications_locales" USING btree ("_locale","_parent_id");
  CREATE UNIQUE INDEX "_site_builder_v_blocks_technology_locales_locale_parent_id_u" ON "_site_builder_v_blocks_technology_locales" USING btree ("_locale","_parent_id");
  CREATE UNIQUE INDEX "_site_builder_v_blocks_process_locales_locale_parent_id_uniq" ON "_site_builder_v_blocks_process_locales" USING btree ("_locale","_parent_id");
  CREATE UNIQUE INDEX "_site_builder_v_blocks_news_locales_locale_parent_id_unique" ON "_site_builder_v_blocks_news_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_site_builder_v_blocks_global_presence_order_idx" ON "_site_builder_v_blocks_global_presence" USING btree ("_order");
  CREATE INDEX "_site_builder_v_blocks_global_presence_parent_id_idx" ON "_site_builder_v_blocks_global_presence" USING btree ("_parent_id");
  CREATE INDEX "_site_builder_v_blocks_global_presence_path_idx" ON "_site_builder_v_blocks_global_presence" USING btree ("_path");
  CREATE UNIQUE INDEX "_site_builder_v_blocks_global_presence_locales_locale_parent" ON "_site_builder_v_blocks_global_presence_locales" USING btree ("_locale","_parent_id");
  CREATE UNIQUE INDEX "_site_builder_v_blocks_cta_locales_locale_parent_id_unique" ON "_site_builder_v_blocks_cta_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_site_builder_v_blocks_feature_grid_features_order_idx" ON "_site_builder_v_blocks_feature_grid_features" USING btree ("_order");
  CREATE INDEX "_site_builder_v_blocks_feature_grid_features_parent_id_idx" ON "_site_builder_v_blocks_feature_grid_features" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_site_builder_v_blocks_feature_grid_features_locales_locale_" ON "_site_builder_v_blocks_feature_grid_features_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_site_builder_v_blocks_feature_grid_order_idx" ON "_site_builder_v_blocks_feature_grid" USING btree ("_order");
  CREATE INDEX "_site_builder_v_blocks_feature_grid_parent_id_idx" ON "_site_builder_v_blocks_feature_grid" USING btree ("_parent_id");
  CREATE INDEX "_site_builder_v_blocks_feature_grid_path_idx" ON "_site_builder_v_blocks_feature_grid" USING btree ("_path");
  CREATE UNIQUE INDEX "_site_builder_v_blocks_feature_grid_locales_locale_parent_id" ON "_site_builder_v_blocks_feature_grid_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_site_builder_v_blocks_product_grid_order_idx" ON "_site_builder_v_blocks_product_grid" USING btree ("_order");
  CREATE INDEX "_site_builder_v_blocks_product_grid_parent_id_idx" ON "_site_builder_v_blocks_product_grid" USING btree ("_parent_id");
  CREATE INDEX "_site_builder_v_blocks_product_grid_path_idx" ON "_site_builder_v_blocks_product_grid" USING btree ("_path");
  CREATE UNIQUE INDEX "_site_builder_v_blocks_product_grid_locales_locale_parent_id" ON "_site_builder_v_blocks_product_grid_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_site_builder_v_blocks_marquee_order_idx" ON "_site_builder_v_blocks_marquee" USING btree ("_order");
  CREATE INDEX "_site_builder_v_blocks_marquee_parent_id_idx" ON "_site_builder_v_blocks_marquee" USING btree ("_parent_id");
  CREATE INDEX "_site_builder_v_blocks_marquee_path_idx" ON "_site_builder_v_blocks_marquee" USING btree ("_path");
  CREATE UNIQUE INDEX "_site_builder_v_blocks_marquee_locales_locale_parent_id_uniq" ON "_site_builder_v_blocks_marquee_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_site_builder_v_blocks_lead_form_order_idx" ON "_site_builder_v_blocks_lead_form" USING btree ("_order");
  CREATE INDEX "_site_builder_v_blocks_lead_form_parent_id_idx" ON "_site_builder_v_blocks_lead_form" USING btree ("_parent_id");
  CREATE INDEX "_site_builder_v_blocks_lead_form_path_idx" ON "_site_builder_v_blocks_lead_form" USING btree ("_path");
  CREATE UNIQUE INDEX "_site_builder_v_blocks_lead_form_locales_locale_parent_id_un" ON "_site_builder_v_blocks_lead_form_locales" USING btree ("_locale","_parent_id");
  CREATE UNIQUE INDEX "_site_builder_v_blocks_text_locales_locale_parent_id_unique" ON "_site_builder_v_blocks_text_locales" USING btree ("_locale","_parent_id");
  CREATE UNIQUE INDEX "_site_builder_v_blocks_image_text_locales_locale_parent_id_u" ON "_site_builder_v_blocks_image_text_locales" USING btree ("_locale","_parent_id");
  CREATE UNIQUE INDEX "_site_builder_v_blocks_image_locales_locale_parent_id_unique" ON "_site_builder_v_blocks_image_locales" USING btree ("_locale","_parent_id");
  CREATE UNIQUE INDEX "_site_builder_v_version_navigation_children_locales_locale_p" ON "_site_builder_v_version_navigation_children_locales" USING btree ("_locale","_parent_id");
  CREATE UNIQUE INDEX "_site_builder_v_version_navigation_locales_locale_parent_id_" ON "_site_builder_v_version_navigation_locales" USING btree ("_locale","_parent_id");
  CREATE UNIQUE INDEX "_site_builder_v_locales_locale_parent_id_unique" ON "_site_builder_v_locales" USING btree ("_locale","_parent_id");
  ALTER TABLE "series" ADD CONSTRAINT "series_hero_image_id_media_id_fk" FOREIGN KEY ("hero_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_series_v" ADD CONSTRAINT "_series_v_version_hero_image_id_media_id_fk" FOREIGN KEY ("version_hero_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "documents_rels" ADD CONSTRAINT "documents_rels_series_fk" FOREIGN KEY ("series_id") REFERENCES "public"."series"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_documents_v_rels" ADD CONSTRAINT "_documents_v_rels_series_fk" FOREIGN KEY ("series_id") REFERENCES "public"."series"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_cross_brand_parts_fk" FOREIGN KEY ("cross_brand_parts_id") REFERENCES "public"."cross_brand_parts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_part_records_fk" FOREIGN KEY ("part_records_id") REFERENCES "public"."part_records"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_part_queries_fk" FOREIGN KEY ("part_queries_id") REFERENCES "public"."part_queries"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_posts_fk" FOREIGN KEY ("posts_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_builder" ADD CONSTRAINT "site_builder_og_image_id_media_id_fk" FOREIGN KEY ("og_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_site_builder_v" ADD CONSTRAINT "_site_builder_v_version_og_image_id_media_id_fk" FOREIGN KEY ("version_og_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "series_hero_image_idx" ON "series" USING btree ("hero_image_id");
  CREATE INDEX "_series_v_version_version_hero_image_idx" ON "_series_v" USING btree ("version_hero_image_id");
  CREATE INDEX "documents_rels_series_id_idx" ON "documents_rels" USING btree ("series_id");
  CREATE INDEX "_documents_v_rels_series_id_idx" ON "_documents_v_rels" USING btree ("series_id");
  CREATE INDEX "payload_locked_documents_rels_cross_brand_parts_id_idx" ON "payload_locked_documents_rels" USING btree ("cross_brand_parts_id");
  CREATE INDEX "payload_locked_documents_rels_part_records_id_idx" ON "payload_locked_documents_rels" USING btree ("part_records_id");
  CREATE INDEX "payload_locked_documents_rels_part_queries_id_idx" ON "payload_locked_documents_rels" USING btree ("part_queries_id");
  CREATE INDEX "payload_locked_documents_rels_posts_id_idx" ON "payload_locked_documents_rels" USING btree ("posts_id");
  CREATE INDEX "site_builder_og_image_idx" ON "site_builder" USING btree ("og_image_id");
  CREATE INDEX "_site_builder_v_version_version_og_image_idx" ON "_site_builder_v" USING btree ("version_og_image_id");
  CREATE INDEX "_site_builder_v_snapshot_idx" ON "_site_builder_v" USING btree ("snapshot");
  CREATE INDEX "_site_builder_v_published_locale_idx" ON "_site_builder_v" USING btree ("published_locale");
  ALTER TABLE "products" DROP COLUMN "seo_title";
  ALTER TABLE "products" DROP COLUMN "seo_description";
  ALTER TABLE "products" DROP COLUMN "name";
  ALTER TABLE "products" DROP COLUMN "tagline";
  ALTER TABLE "products" DROP COLUMN "description";
  ALTER TABLE "products" DROP COLUMN "capacity";
  ALTER TABLE "products" DROP COLUMN "interface";
  ALTER TABLE "products" DROP COLUMN "temperature";
  ALTER TABLE "products" DROP COLUMN "package";
  ALTER TABLE "_products_v" DROP COLUMN "version_seo_title";
  ALTER TABLE "_products_v" DROP COLUMN "version_seo_description";
  ALTER TABLE "_products_v" DROP COLUMN "version_name";
  ALTER TABLE "_products_v" DROP COLUMN "version_tagline";
  ALTER TABLE "_products_v" DROP COLUMN "version_description";
  ALTER TABLE "_products_v" DROP COLUMN "version_capacity";
  ALTER TABLE "_products_v" DROP COLUMN "version_interface";
  ALTER TABLE "_products_v" DROP COLUMN "version_temperature";
  ALTER TABLE "_products_v" DROP COLUMN "version_package";
  ALTER TABLE "series" DROP COLUMN "name";
  ALTER TABLE "series" DROP COLUMN "description";
  ALTER TABLE "_series_v" DROP COLUMN "version_name";
  ALTER TABLE "_series_v" DROP COLUMN "version_description";
  ALTER TABLE "media" DROP COLUMN "alt";
  ALTER TABLE "documents" DROP COLUMN "title";
  ALTER TABLE "documents" DROP COLUMN "summary";
  ALTER TABLE "documents" DROP COLUMN "change_log";
  ALTER TABLE "_documents_v" DROP COLUMN "version_title";
  ALTER TABLE "_documents_v" DROP COLUMN "version_summary";
  ALTER TABLE "_documents_v" DROP COLUMN "version_change_log";
  ALTER TABLE "applications_needs" DROP COLUMN "title";
  ALTER TABLE "applications_needs" DROP COLUMN "description";
  ALTER TABLE "applications" DROP COLUMN "eyebrow";
  ALTER TABLE "applications" DROP COLUMN "headline";
  ALTER TABLE "applications" DROP COLUMN "title";
  ALTER TABLE "applications" DROP COLUMN "description";
  ALTER TABLE "_applications_v_version_needs" DROP COLUMN "title";
  ALTER TABLE "_applications_v_version_needs" DROP COLUMN "description";
  ALTER TABLE "_applications_v" DROP COLUMN "version_eyebrow";
  ALTER TABLE "_applications_v" DROP COLUMN "version_headline";
  ALTER TABLE "_applications_v" DROP COLUMN "version_title";
  ALTER TABLE "_applications_v" DROP COLUMN "version_description";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "news_id";
  ALTER TABLE "site_settings" DROP COLUMN "applications_description";
  ALTER TABLE "site_settings" DROP COLUMN "technology_heading";
  ALTER TABLE "site_settings" DROP COLUMN "technology_description";
  ALTER TABLE "site_settings" DROP COLUMN "process_heading";
  ALTER TABLE "site_settings" DROP COLUMN "process_title1";
  ALTER TABLE "site_settings" DROP COLUMN "process_body1";
  ALTER TABLE "site_settings" DROP COLUMN "process_title2";
  ALTER TABLE "site_settings" DROP COLUMN "process_body2";
  ALTER TABLE "site_settings" DROP COLUMN "process_title3";
  ALTER TABLE "site_settings" DROP COLUMN "process_body3";
  ALTER TABLE "site_settings" DROP COLUMN "insights_heading";
  ALTER TABLE "site_settings" DROP COLUMN "hero_title_line1";
  ALTER TABLE "site_settings" DROP COLUMN "hero_title_line2";
  ALTER TABLE "site_settings" DROP COLUMN "hero_description";
  ALTER TABLE "site_settings" DROP COLUMN "products_heading";
  ALTER TABLE "site_settings" DROP COLUMN "applications_heading";
  ALTER TABLE "site_settings" DROP COLUMN "cta_heading";
  ALTER TABLE "site_settings" DROP COLUMN "about_title";
  ALTER TABLE "site_settings" DROP COLUMN "about_description";
  ALTER TABLE "site_settings" DROP COLUMN "brand_name";
  ALTER TABLE "site_settings" DROP COLUMN "tagline";
  ALTER TABLE "site_settings" DROP COLUMN "address";
  ALTER TABLE "_site_settings_v" DROP COLUMN "version_applications_description";
  ALTER TABLE "_site_settings_v" DROP COLUMN "version_technology_heading";
  ALTER TABLE "_site_settings_v" DROP COLUMN "version_technology_description";
  ALTER TABLE "_site_settings_v" DROP COLUMN "version_process_heading";
  ALTER TABLE "_site_settings_v" DROP COLUMN "version_process_title1";
  ALTER TABLE "_site_settings_v" DROP COLUMN "version_process_body1";
  ALTER TABLE "_site_settings_v" DROP COLUMN "version_process_title2";
  ALTER TABLE "_site_settings_v" DROP COLUMN "version_process_body2";
  ALTER TABLE "_site_settings_v" DROP COLUMN "version_process_title3";
  ALTER TABLE "_site_settings_v" DROP COLUMN "version_process_body3";
  ALTER TABLE "_site_settings_v" DROP COLUMN "version_insights_heading";
  ALTER TABLE "_site_settings_v" DROP COLUMN "version_hero_title_line1";
  ALTER TABLE "_site_settings_v" DROP COLUMN "version_hero_title_line2";
  ALTER TABLE "_site_settings_v" DROP COLUMN "version_hero_description";
  ALTER TABLE "_site_settings_v" DROP COLUMN "version_products_heading";
  ALTER TABLE "_site_settings_v" DROP COLUMN "version_applications_heading";
  ALTER TABLE "_site_settings_v" DROP COLUMN "version_cta_heading";
  ALTER TABLE "_site_settings_v" DROP COLUMN "version_about_title";
  ALTER TABLE "_site_settings_v" DROP COLUMN "version_about_description";
  ALTER TABLE "_site_settings_v" DROP COLUMN "version_brand_name";
  ALTER TABLE "_site_settings_v" DROP COLUMN "version_tagline";
  ALTER TABLE "_site_settings_v" DROP COLUMN "version_address";
  ALTER TABLE "site_builder_blocks_hero" DROP COLUMN "title";
  ALTER TABLE "site_builder_blocks_hero" DROP COLUMN "subtitle";
  ALTER TABLE "site_builder_blocks_hero" DROP COLUMN "text";
  ALTER TABLE "site_builder_blocks_hero" DROP COLUMN "button_label";
  ALTER TABLE "site_builder_blocks_products" DROP COLUMN "title";
  ALTER TABLE "site_builder_blocks_products" DROP COLUMN "subtitle";
  ALTER TABLE "site_builder_blocks_products" DROP COLUMN "text";
  ALTER TABLE "site_builder_blocks_products" DROP COLUMN "button_label";
  ALTER TABLE "site_builder_blocks_applications" DROP COLUMN "title";
  ALTER TABLE "site_builder_blocks_applications" DROP COLUMN "subtitle";
  ALTER TABLE "site_builder_blocks_applications" DROP COLUMN "text";
  ALTER TABLE "site_builder_blocks_applications" DROP COLUMN "button_label";
  ALTER TABLE "site_builder_blocks_technology" DROP COLUMN "title";
  ALTER TABLE "site_builder_blocks_technology" DROP COLUMN "subtitle";
  ALTER TABLE "site_builder_blocks_technology" DROP COLUMN "text";
  ALTER TABLE "site_builder_blocks_technology" DROP COLUMN "button_label";
  ALTER TABLE "site_builder_blocks_process" DROP COLUMN "title";
  ALTER TABLE "site_builder_blocks_process" DROP COLUMN "subtitle";
  ALTER TABLE "site_builder_blocks_process" DROP COLUMN "text";
  ALTER TABLE "site_builder_blocks_process" DROP COLUMN "button_label";
  ALTER TABLE "site_builder_blocks_news" DROP COLUMN "title";
  ALTER TABLE "site_builder_blocks_news" DROP COLUMN "subtitle";
  ALTER TABLE "site_builder_blocks_news" DROP COLUMN "text";
  ALTER TABLE "site_builder_blocks_news" DROP COLUMN "button_label";
  ALTER TABLE "site_builder_blocks_cta" DROP COLUMN "title";
  ALTER TABLE "site_builder_blocks_cta" DROP COLUMN "subtitle";
  ALTER TABLE "site_builder_blocks_cta" DROP COLUMN "text";
  ALTER TABLE "site_builder_blocks_cta" DROP COLUMN "button_label";
  ALTER TABLE "site_builder_blocks_text" DROP COLUMN "title";
  ALTER TABLE "site_builder_blocks_text" DROP COLUMN "subtitle";
  ALTER TABLE "site_builder_blocks_text" DROP COLUMN "text";
  ALTER TABLE "site_builder_blocks_text" DROP COLUMN "button_label";
  ALTER TABLE "site_builder_blocks_image_text" DROP COLUMN "title";
  ALTER TABLE "site_builder_blocks_image_text" DROP COLUMN "subtitle";
  ALTER TABLE "site_builder_blocks_image_text" DROP COLUMN "text";
  ALTER TABLE "site_builder_blocks_image_text" DROP COLUMN "button_label";
  ALTER TABLE "site_builder_blocks_image" DROP COLUMN "title";
  ALTER TABLE "site_builder_blocks_image" DROP COLUMN "subtitle";
  ALTER TABLE "site_builder_blocks_image" DROP COLUMN "text";
  ALTER TABLE "site_builder_blocks_image" DROP COLUMN "button_label";
  ALTER TABLE "site_builder_navigation_children" DROP COLUMN "label";
  ALTER TABLE "site_builder_navigation" DROP COLUMN "label";
  ALTER TABLE "_site_builder_v_blocks_hero" DROP COLUMN "title";
  ALTER TABLE "_site_builder_v_blocks_hero" DROP COLUMN "subtitle";
  ALTER TABLE "_site_builder_v_blocks_hero" DROP COLUMN "text";
  ALTER TABLE "_site_builder_v_blocks_hero" DROP COLUMN "button_label";
  ALTER TABLE "_site_builder_v_blocks_products" DROP COLUMN "title";
  ALTER TABLE "_site_builder_v_blocks_products" DROP COLUMN "subtitle";
  ALTER TABLE "_site_builder_v_blocks_products" DROP COLUMN "text";
  ALTER TABLE "_site_builder_v_blocks_products" DROP COLUMN "button_label";
  ALTER TABLE "_site_builder_v_blocks_applications" DROP COLUMN "title";
  ALTER TABLE "_site_builder_v_blocks_applications" DROP COLUMN "subtitle";
  ALTER TABLE "_site_builder_v_blocks_applications" DROP COLUMN "text";
  ALTER TABLE "_site_builder_v_blocks_applications" DROP COLUMN "button_label";
  ALTER TABLE "_site_builder_v_blocks_technology" DROP COLUMN "title";
  ALTER TABLE "_site_builder_v_blocks_technology" DROP COLUMN "subtitle";
  ALTER TABLE "_site_builder_v_blocks_technology" DROP COLUMN "text";
  ALTER TABLE "_site_builder_v_blocks_technology" DROP COLUMN "button_label";
  ALTER TABLE "_site_builder_v_blocks_process" DROP COLUMN "title";
  ALTER TABLE "_site_builder_v_blocks_process" DROP COLUMN "subtitle";
  ALTER TABLE "_site_builder_v_blocks_process" DROP COLUMN "text";
  ALTER TABLE "_site_builder_v_blocks_process" DROP COLUMN "button_label";
  ALTER TABLE "_site_builder_v_blocks_news" DROP COLUMN "title";
  ALTER TABLE "_site_builder_v_blocks_news" DROP COLUMN "subtitle";
  ALTER TABLE "_site_builder_v_blocks_news" DROP COLUMN "text";
  ALTER TABLE "_site_builder_v_blocks_news" DROP COLUMN "button_label";
  ALTER TABLE "_site_builder_v_blocks_cta" DROP COLUMN "title";
  ALTER TABLE "_site_builder_v_blocks_cta" DROP COLUMN "subtitle";
  ALTER TABLE "_site_builder_v_blocks_cta" DROP COLUMN "text";
  ALTER TABLE "_site_builder_v_blocks_cta" DROP COLUMN "button_label";
  ALTER TABLE "_site_builder_v_blocks_text" DROP COLUMN "title";
  ALTER TABLE "_site_builder_v_blocks_text" DROP COLUMN "subtitle";
  ALTER TABLE "_site_builder_v_blocks_text" DROP COLUMN "text";
  ALTER TABLE "_site_builder_v_blocks_text" DROP COLUMN "button_label";
  ALTER TABLE "_site_builder_v_blocks_image_text" DROP COLUMN "title";
  ALTER TABLE "_site_builder_v_blocks_image_text" DROP COLUMN "subtitle";
  ALTER TABLE "_site_builder_v_blocks_image_text" DROP COLUMN "text";
  ALTER TABLE "_site_builder_v_blocks_image_text" DROP COLUMN "button_label";
  ALTER TABLE "_site_builder_v_blocks_image" DROP COLUMN "title";
  ALTER TABLE "_site_builder_v_blocks_image" DROP COLUMN "subtitle";
  ALTER TABLE "_site_builder_v_blocks_image" DROP COLUMN "text";
  ALTER TABLE "_site_builder_v_blocks_image" DROP COLUMN "button_label";
  ALTER TABLE "_site_builder_v_version_navigation_children" DROP COLUMN "label";
  ALTER TABLE "_site_builder_v_version_navigation" DROP COLUMN "label";
  DROP TYPE "public"."enum_news_publication_status";
  DROP TYPE "public"."enum_news_category";
  DROP TYPE "public"."enum__news_v_version_publication_status";
  DROP TYPE "public"."enum__news_v_version_category";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_news_publication_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_news_category" AS ENUM('技术洞察', '公司动态', '应用笔记');
  CREATE TYPE "public"."enum__news_v_version_publication_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__news_v_version_category" AS ENUM('技术洞察', '公司动态', '应用笔记');
  CREATE TABLE "news" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"publication_status" "enum_news_publication_status" DEFAULT 'draft' NOT NULL,
  	"title" varchar NOT NULL,
  	"slug" varchar NOT NULL,
  	"category" "enum_news_category",
  	"summary" varchar,
  	"content" jsonb,
  	"image_id" integer,
  	"published_at" timestamp(3) with time zone,
  	"is_sample" boolean DEFAULT true,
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
  
  ALTER TABLE "products_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_products_v_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cross_brand_parts_applications" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cross_brand_parts" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_cross_brand_parts_v_version_applications" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_cross_brand_parts_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "part_records" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "part_records_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "part_queries" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "series_advantages" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "series_advantages_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "series_features" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "series_features_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "series_applications" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "series_applications_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "series_platforms" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "series_platforms_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "series_table_columns" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "series_table_columns_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "series_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_series_v_version_advantages" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_series_v_version_advantages_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_series_v_version_features" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_series_v_version_features_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_series_v_version_applications" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_series_v_version_applications_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_series_v_version_platforms" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_series_v_version_platforms_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_series_v_version_table_columns" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_series_v_version_table_columns_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_series_v_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "media_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "documents_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_documents_v_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "applications_needs_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "applications_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_applications_v_version_needs_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_applications_v_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "posts" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "posts_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_posts_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_posts_v_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_settings_hero_slides" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_settings_hero_slides_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_settings_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_settings_v_version_hero_slides" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_settings_v_version_hero_slides_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_settings_v_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_builder_blocks_hero_slides" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_builder_blocks_hero_slides_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_builder_blocks_hero_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_builder_blocks_stats" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_builder_blocks_stats_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_builder_blocks_products_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_builder_blocks_applications_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_builder_blocks_technology_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_builder_blocks_process_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_builder_blocks_news_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_builder_blocks_global_presence" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_builder_blocks_global_presence_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_builder_blocks_cta_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_builder_blocks_feature_grid_features" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_builder_blocks_feature_grid_features_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_builder_blocks_feature_grid" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_builder_blocks_feature_grid_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_builder_blocks_product_grid" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_builder_blocks_product_grid_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_builder_blocks_marquee" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_builder_blocks_marquee_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_builder_blocks_lead_form" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_builder_blocks_lead_form_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_builder_blocks_text_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_builder_blocks_image_text_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_builder_blocks_image_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_builder_navigation_children_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_builder_navigation_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_builder_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_builder_v_blocks_hero_slides" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_builder_v_blocks_hero_slides_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_builder_v_blocks_hero_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_builder_v_blocks_stats" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_builder_v_blocks_stats_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_builder_v_blocks_products_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_builder_v_blocks_applications_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_builder_v_blocks_technology_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_builder_v_blocks_process_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_builder_v_blocks_news_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_builder_v_blocks_global_presence" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_builder_v_blocks_global_presence_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_builder_v_blocks_cta_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_builder_v_blocks_feature_grid_features" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_builder_v_blocks_feature_grid_features_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_builder_v_blocks_feature_grid" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_builder_v_blocks_feature_grid_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_builder_v_blocks_product_grid" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_builder_v_blocks_product_grid_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_builder_v_blocks_marquee" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_builder_v_blocks_marquee_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_builder_v_blocks_lead_form" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_builder_v_blocks_lead_form_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_builder_v_blocks_text_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_builder_v_blocks_image_text_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_builder_v_blocks_image_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_builder_v_version_navigation_children_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_builder_v_version_navigation_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_builder_v_locales" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "products_locales" CASCADE;
  DROP TABLE "_products_v_locales" CASCADE;
  DROP TABLE "cross_brand_parts_applications" CASCADE;
  DROP TABLE "cross_brand_parts" CASCADE;
  DROP TABLE "_cross_brand_parts_v_version_applications" CASCADE;
  DROP TABLE "_cross_brand_parts_v" CASCADE;
  DROP TABLE "part_records" CASCADE;
  DROP TABLE "part_records_rels" CASCADE;
  DROP TABLE "part_queries" CASCADE;
  DROP TABLE "series_advantages" CASCADE;
  DROP TABLE "series_advantages_locales" CASCADE;
  DROP TABLE "series_features" CASCADE;
  DROP TABLE "series_features_locales" CASCADE;
  DROP TABLE "series_applications" CASCADE;
  DROP TABLE "series_applications_locales" CASCADE;
  DROP TABLE "series_platforms" CASCADE;
  DROP TABLE "series_platforms_locales" CASCADE;
  DROP TABLE "series_table_columns" CASCADE;
  DROP TABLE "series_table_columns_locales" CASCADE;
  DROP TABLE "series_locales" CASCADE;
  DROP TABLE "_series_v_version_advantages" CASCADE;
  DROP TABLE "_series_v_version_advantages_locales" CASCADE;
  DROP TABLE "_series_v_version_features" CASCADE;
  DROP TABLE "_series_v_version_features_locales" CASCADE;
  DROP TABLE "_series_v_version_applications" CASCADE;
  DROP TABLE "_series_v_version_applications_locales" CASCADE;
  DROP TABLE "_series_v_version_platforms" CASCADE;
  DROP TABLE "_series_v_version_platforms_locales" CASCADE;
  DROP TABLE "_series_v_version_table_columns" CASCADE;
  DROP TABLE "_series_v_version_table_columns_locales" CASCADE;
  DROP TABLE "_series_v_locales" CASCADE;
  DROP TABLE "media_locales" CASCADE;
  DROP TABLE "documents_locales" CASCADE;
  DROP TABLE "_documents_v_locales" CASCADE;
  DROP TABLE "applications_needs_locales" CASCADE;
  DROP TABLE "applications_locales" CASCADE;
  DROP TABLE "_applications_v_version_needs_locales" CASCADE;
  DROP TABLE "_applications_v_locales" CASCADE;
  DROP TABLE "posts" CASCADE;
  DROP TABLE "posts_locales" CASCADE;
  DROP TABLE "_posts_v" CASCADE;
  DROP TABLE "_posts_v_locales" CASCADE;
  DROP TABLE "site_settings_hero_slides" CASCADE;
  DROP TABLE "site_settings_hero_slides_locales" CASCADE;
  DROP TABLE "site_settings_locales" CASCADE;
  DROP TABLE "_site_settings_v_version_hero_slides" CASCADE;
  DROP TABLE "_site_settings_v_version_hero_slides_locales" CASCADE;
  DROP TABLE "_site_settings_v_locales" CASCADE;
  DROP TABLE "site_builder_blocks_hero_slides" CASCADE;
  DROP TABLE "site_builder_blocks_hero_slides_locales" CASCADE;
  DROP TABLE "site_builder_blocks_hero_locales" CASCADE;
  DROP TABLE "site_builder_blocks_stats" CASCADE;
  DROP TABLE "site_builder_blocks_stats_locales" CASCADE;
  DROP TABLE "site_builder_blocks_products_locales" CASCADE;
  DROP TABLE "site_builder_blocks_applications_locales" CASCADE;
  DROP TABLE "site_builder_blocks_technology_locales" CASCADE;
  DROP TABLE "site_builder_blocks_process_locales" CASCADE;
  DROP TABLE "site_builder_blocks_news_locales" CASCADE;
  DROP TABLE "site_builder_blocks_global_presence" CASCADE;
  DROP TABLE "site_builder_blocks_global_presence_locales" CASCADE;
  DROP TABLE "site_builder_blocks_cta_locales" CASCADE;
  DROP TABLE "site_builder_blocks_feature_grid_features" CASCADE;
  DROP TABLE "site_builder_blocks_feature_grid_features_locales" CASCADE;
  DROP TABLE "site_builder_blocks_feature_grid" CASCADE;
  DROP TABLE "site_builder_blocks_feature_grid_locales" CASCADE;
  DROP TABLE "site_builder_blocks_product_grid" CASCADE;
  DROP TABLE "site_builder_blocks_product_grid_locales" CASCADE;
  DROP TABLE "site_builder_blocks_marquee" CASCADE;
  DROP TABLE "site_builder_blocks_marquee_locales" CASCADE;
  DROP TABLE "site_builder_blocks_lead_form" CASCADE;
  DROP TABLE "site_builder_blocks_lead_form_locales" CASCADE;
  DROP TABLE "site_builder_blocks_text_locales" CASCADE;
  DROP TABLE "site_builder_blocks_image_text_locales" CASCADE;
  DROP TABLE "site_builder_blocks_image_locales" CASCADE;
  DROP TABLE "site_builder_navigation_children_locales" CASCADE;
  DROP TABLE "site_builder_navigation_locales" CASCADE;
  DROP TABLE "site_builder_locales" CASCADE;
  DROP TABLE "_site_builder_v_blocks_hero_slides" CASCADE;
  DROP TABLE "_site_builder_v_blocks_hero_slides_locales" CASCADE;
  DROP TABLE "_site_builder_v_blocks_hero_locales" CASCADE;
  DROP TABLE "_site_builder_v_blocks_stats" CASCADE;
  DROP TABLE "_site_builder_v_blocks_stats_locales" CASCADE;
  DROP TABLE "_site_builder_v_blocks_products_locales" CASCADE;
  DROP TABLE "_site_builder_v_blocks_applications_locales" CASCADE;
  DROP TABLE "_site_builder_v_blocks_technology_locales" CASCADE;
  DROP TABLE "_site_builder_v_blocks_process_locales" CASCADE;
  DROP TABLE "_site_builder_v_blocks_news_locales" CASCADE;
  DROP TABLE "_site_builder_v_blocks_global_presence" CASCADE;
  DROP TABLE "_site_builder_v_blocks_global_presence_locales" CASCADE;
  DROP TABLE "_site_builder_v_blocks_cta_locales" CASCADE;
  DROP TABLE "_site_builder_v_blocks_feature_grid_features" CASCADE;
  DROP TABLE "_site_builder_v_blocks_feature_grid_features_locales" CASCADE;
  DROP TABLE "_site_builder_v_blocks_feature_grid" CASCADE;
  DROP TABLE "_site_builder_v_blocks_feature_grid_locales" CASCADE;
  DROP TABLE "_site_builder_v_blocks_product_grid" CASCADE;
  DROP TABLE "_site_builder_v_blocks_product_grid_locales" CASCADE;
  DROP TABLE "_site_builder_v_blocks_marquee" CASCADE;
  DROP TABLE "_site_builder_v_blocks_marquee_locales" CASCADE;
  DROP TABLE "_site_builder_v_blocks_lead_form" CASCADE;
  DROP TABLE "_site_builder_v_blocks_lead_form_locales" CASCADE;
  DROP TABLE "_site_builder_v_blocks_text_locales" CASCADE;
  DROP TABLE "_site_builder_v_blocks_image_text_locales" CASCADE;
  DROP TABLE "_site_builder_v_blocks_image_locales" CASCADE;
  DROP TABLE "_site_builder_v_version_navigation_children_locales" CASCADE;
  DROP TABLE "_site_builder_v_version_navigation_locales" CASCADE;
  DROP TABLE "_site_builder_v_locales" CASCADE;
  ALTER TABLE "series" DROP CONSTRAINT "series_hero_image_id_media_id_fk";
  
  ALTER TABLE "_series_v" DROP CONSTRAINT "_series_v_version_hero_image_id_media_id_fk";
  
  ALTER TABLE "documents_rels" DROP CONSTRAINT "documents_rels_series_fk";
  
  ALTER TABLE "_documents_v_rels" DROP CONSTRAINT "_documents_v_rels_series_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_cross_brand_parts_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_part_records_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_part_queries_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_posts_fk";
  
  ALTER TABLE "site_builder" DROP CONSTRAINT "site_builder_og_image_id_media_id_fk";
  
  ALTER TABLE "_site_builder_v" DROP CONSTRAINT "_site_builder_v_version_og_image_id_media_id_fk";
  
  ALTER TABLE "products" ALTER COLUMN "category" SET DATA TYPE text;
  DROP TYPE "public"."enum_products_category";
  CREATE TYPE "public"."enum_products_category" AS ENUM('eMMC', 'UFS', 'SPI NAND');
  ALTER TABLE "products" ALTER COLUMN "category" SET DATA TYPE "public"."enum_products_category" USING "category"::"public"."enum_products_category";
  ALTER TABLE "_products_v" ALTER COLUMN "version_category" SET DATA TYPE text;
  DROP TYPE "public"."enum__products_v_version_category";
  CREATE TYPE "public"."enum__products_v_version_category" AS ENUM('eMMC', 'UFS', 'SPI NAND');
  ALTER TABLE "_products_v" ALTER COLUMN "version_category" SET DATA TYPE "public"."enum__products_v_version_category" USING "version_category"::"public"."enum__products_v_version_category";
  ALTER TABLE "series" ALTER COLUMN "category" SET DATA TYPE text;
  DROP TYPE "public"."enum_series_category";
  CREATE TYPE "public"."enum_series_category" AS ENUM('eMMC', 'UFS', 'SPI NAND');
  ALTER TABLE "series" ALTER COLUMN "category" SET DATA TYPE "public"."enum_series_category" USING "category"::"public"."enum_series_category";
  ALTER TABLE "_series_v" ALTER COLUMN "version_category" SET DATA TYPE text;
  DROP TYPE "public"."enum__series_v_version_category";
  CREATE TYPE "public"."enum__series_v_version_category" AS ENUM('eMMC', 'UFS', 'SPI NAND');
  ALTER TABLE "_series_v" ALTER COLUMN "version_category" SET DATA TYPE "public"."enum__series_v_version_category" USING "version_category"::"public"."enum__series_v_version_category";
  ALTER TABLE "media" ALTER COLUMN "purpose" SET DATA TYPE text;
  ALTER TABLE "media" ALTER COLUMN "purpose" SET DEFAULT 'legacy'::text;
  DROP TYPE "public"."enum_media_purpose";
  CREATE TYPE "public"."enum_media_purpose" AS ENUM('legacy', 'heroDesktop', 'heroMobile', 'product', 'technology', 'sceneCard', 'sceneHero', 'news', 'company', 'social');
  ALTER TABLE "media" ALTER COLUMN "purpose" SET DEFAULT 'legacy'::"public"."enum_media_purpose";
  ALTER TABLE "media" ALTER COLUMN "purpose" SET DATA TYPE "public"."enum_media_purpose" USING "purpose"::"public"."enum_media_purpose";
  ALTER TABLE "theme_config" ALTER COLUMN "active_template" SET DATA TYPE text;
  ALTER TABLE "theme_config" ALTER COLUMN "active_template" SET DEFAULT 'default'::text;
  DROP TYPE "public"."enum_theme_config_active_template";
  CREATE TYPE "public"."enum_theme_config_active_template" AS ENUM('default', 'dark-tech', 'minimal', 'automotive', 'chip-atlas');
  ALTER TABLE "theme_config" ALTER COLUMN "active_template" SET DEFAULT 'default'::"public"."enum_theme_config_active_template";
  ALTER TABLE "theme_config" ALTER COLUMN "active_template" SET DATA TYPE "public"."enum_theme_config_active_template" USING "active_template"::"public"."enum_theme_config_active_template";
  ALTER TABLE "site_builder" ALTER COLUMN "template" SET DATA TYPE text;
  ALTER TABLE "site_builder" ALTER COLUMN "template" SET DEFAULT 'inherit'::text;
  DROP TYPE "public"."enum_site_builder_template";
  CREATE TYPE "public"."enum_site_builder_template" AS ENUM('inherit', 'dark-tech', 'default', 'minimal', 'chip-atlas');
  ALTER TABLE "site_builder" ALTER COLUMN "template" SET DEFAULT 'inherit'::"public"."enum_site_builder_template";
  ALTER TABLE "site_builder" ALTER COLUMN "template" SET DATA TYPE "public"."enum_site_builder_template" USING "template"::"public"."enum_site_builder_template";
  ALTER TABLE "_site_builder_v" ALTER COLUMN "version_template" SET DATA TYPE text;
  ALTER TABLE "_site_builder_v" ALTER COLUMN "version_template" SET DEFAULT 'inherit'::text;
  DROP TYPE "public"."enum__site_builder_v_version_template";
  CREATE TYPE "public"."enum__site_builder_v_version_template" AS ENUM('inherit', 'dark-tech', 'default', 'minimal', 'chip-atlas');
  ALTER TABLE "_site_builder_v" ALTER COLUMN "version_template" SET DEFAULT 'inherit'::"public"."enum__site_builder_v_version_template";
  ALTER TABLE "_site_builder_v" ALTER COLUMN "version_template" SET DATA TYPE "public"."enum__site_builder_v_version_template" USING "version_template"::"public"."enum__site_builder_v_version_template";
  DROP INDEX "series_hero_image_idx";
  DROP INDEX "_series_v_version_version_hero_image_idx";
  DROP INDEX "documents_rels_series_id_idx";
  DROP INDEX "_documents_v_rels_series_id_idx";
  DROP INDEX "payload_locked_documents_rels_cross_brand_parts_id_idx";
  DROP INDEX "payload_locked_documents_rels_part_records_id_idx";
  DROP INDEX "payload_locked_documents_rels_part_queries_id_idx";
  DROP INDEX "payload_locked_documents_rels_posts_id_idx";
  DROP INDEX "site_builder_og_image_idx";
  DROP INDEX "_site_builder_v_version_version_og_image_idx";
  DROP INDEX "_site_builder_v_snapshot_idx";
  DROP INDEX "_site_builder_v_published_locale_idx";
  ALTER TABLE "leads" ALTER COLUMN "company_name" SET NOT NULL;
  ALTER TABLE "leads" ALTER COLUMN "application" SET NOT NULL;
  ALTER TABLE "site_builder_blocks_hero" ALTER COLUMN "button_u_r_l" DROP DEFAULT;
  ALTER TABLE "site_builder" ALTER COLUMN "enabled" SET DEFAULT false;
  ALTER TABLE "_site_builder_v_blocks_hero" ALTER COLUMN "button_u_r_l" DROP DEFAULT;
  ALTER TABLE "_site_builder_v" ALTER COLUMN "version_enabled" SET DEFAULT false;
  ALTER TABLE "products" ADD COLUMN "seo_title" varchar;
  ALTER TABLE "products" ADD COLUMN "seo_description" varchar;
  ALTER TABLE "products" ADD COLUMN "name" varchar NOT NULL;
  ALTER TABLE "products" ADD COLUMN "tagline" varchar;
  ALTER TABLE "products" ADD COLUMN "description" varchar;
  ALTER TABLE "products" ADD COLUMN "capacity" varchar;
  ALTER TABLE "products" ADD COLUMN "interface" varchar;
  ALTER TABLE "products" ADD COLUMN "temperature" varchar;
  ALTER TABLE "products" ADD COLUMN "package" varchar;
  ALTER TABLE "_products_v" ADD COLUMN "version_seo_title" varchar;
  ALTER TABLE "_products_v" ADD COLUMN "version_seo_description" varchar;
  ALTER TABLE "_products_v" ADD COLUMN "version_name" varchar NOT NULL;
  ALTER TABLE "_products_v" ADD COLUMN "version_tagline" varchar;
  ALTER TABLE "_products_v" ADD COLUMN "version_description" varchar;
  ALTER TABLE "_products_v" ADD COLUMN "version_capacity" varchar;
  ALTER TABLE "_products_v" ADD COLUMN "version_interface" varchar;
  ALTER TABLE "_products_v" ADD COLUMN "version_temperature" varchar;
  ALTER TABLE "_products_v" ADD COLUMN "version_package" varchar;
  ALTER TABLE "series" ADD COLUMN "name" varchar NOT NULL;
  ALTER TABLE "series" ADD COLUMN "description" varchar;
  ALTER TABLE "_series_v" ADD COLUMN "version_name" varchar NOT NULL;
  ALTER TABLE "_series_v" ADD COLUMN "version_description" varchar;
  ALTER TABLE "media" ADD COLUMN "alt" varchar NOT NULL;
  ALTER TABLE "documents" ADD COLUMN "title" varchar NOT NULL;
  ALTER TABLE "documents" ADD COLUMN "summary" varchar;
  ALTER TABLE "documents" ADD COLUMN "change_log" varchar;
  ALTER TABLE "_documents_v" ADD COLUMN "version_title" varchar NOT NULL;
  ALTER TABLE "_documents_v" ADD COLUMN "version_summary" varchar;
  ALTER TABLE "_documents_v" ADD COLUMN "version_change_log" varchar;
  ALTER TABLE "applications_needs" ADD COLUMN "title" varchar NOT NULL;
  ALTER TABLE "applications_needs" ADD COLUMN "description" varchar NOT NULL;
  ALTER TABLE "applications" ADD COLUMN "eyebrow" varchar;
  ALTER TABLE "applications" ADD COLUMN "headline" varchar;
  ALTER TABLE "applications" ADD COLUMN "title" varchar NOT NULL;
  ALTER TABLE "applications" ADD COLUMN "description" varchar;
  ALTER TABLE "_applications_v_version_needs" ADD COLUMN "title" varchar NOT NULL;
  ALTER TABLE "_applications_v_version_needs" ADD COLUMN "description" varchar NOT NULL;
  ALTER TABLE "_applications_v" ADD COLUMN "version_eyebrow" varchar;
  ALTER TABLE "_applications_v" ADD COLUMN "version_headline" varchar;
  ALTER TABLE "_applications_v" ADD COLUMN "version_title" varchar NOT NULL;
  ALTER TABLE "_applications_v" ADD COLUMN "version_description" varchar;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "news_id" integer;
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
  ALTER TABLE "site_settings" ADD COLUMN "hero_title_line1" varchar DEFAULT '方寸之间，';
  ALTER TABLE "site_settings" ADD COLUMN "hero_title_line2" varchar DEFAULT '承载无限可能。';
  ALTER TABLE "site_settings" ADD COLUMN "hero_description" varchar DEFAULT '让每一次启动、每一份数据，连接设备的下一种可能。';
  ALTER TABLE "site_settings" ADD COLUMN "products_heading" varchar DEFAULT '为不同的设备，找到合适的存储。';
  ALTER TABLE "site_settings" ADD COLUMN "applications_heading" varchar DEFAULT '面向真实世界的每一种需求。';
  ALTER TABLE "site_settings" ADD COLUMN "cta_heading" varchar DEFAULT '您的下一款设备，从这里开始。';
  ALTER TABLE "site_settings" ADD COLUMN "about_title" varchar DEFAULT '专注方寸，连接更大的可能。';
  ALTER TABLE "site_settings" ADD COLUMN "about_description" varchar;
  ALTER TABLE "site_settings" ADD COLUMN "brand_name" varchar DEFAULT '芯存科技';
  ALTER TABLE "site_settings" ADD COLUMN "tagline" varchar DEFAULT '以可靠存储，连接无限可能。';
  ALTER TABLE "site_settings" ADD COLUMN "address" varchar;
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
  ALTER TABLE "_site_settings_v" ADD COLUMN "version_hero_title_line1" varchar DEFAULT '方寸之间，';
  ALTER TABLE "_site_settings_v" ADD COLUMN "version_hero_title_line2" varchar DEFAULT '承载无限可能。';
  ALTER TABLE "_site_settings_v" ADD COLUMN "version_hero_description" varchar DEFAULT '让每一次启动、每一份数据，连接设备的下一种可能。';
  ALTER TABLE "_site_settings_v" ADD COLUMN "version_products_heading" varchar DEFAULT '为不同的设备，找到合适的存储。';
  ALTER TABLE "_site_settings_v" ADD COLUMN "version_applications_heading" varchar DEFAULT '面向真实世界的每一种需求。';
  ALTER TABLE "_site_settings_v" ADD COLUMN "version_cta_heading" varchar DEFAULT '您的下一款设备，从这里开始。';
  ALTER TABLE "_site_settings_v" ADD COLUMN "version_about_title" varchar DEFAULT '专注方寸，连接更大的可能。';
  ALTER TABLE "_site_settings_v" ADD COLUMN "version_about_description" varchar;
  ALTER TABLE "_site_settings_v" ADD COLUMN "version_brand_name" varchar DEFAULT '芯存科技';
  ALTER TABLE "_site_settings_v" ADD COLUMN "version_tagline" varchar DEFAULT '以可靠存储，连接无限可能。';
  ALTER TABLE "_site_settings_v" ADD COLUMN "version_address" varchar;
  ALTER TABLE "site_builder_blocks_hero" ADD COLUMN "title" varchar;
  ALTER TABLE "site_builder_blocks_hero" ADD COLUMN "subtitle" varchar;
  ALTER TABLE "site_builder_blocks_hero" ADD COLUMN "text" varchar;
  ALTER TABLE "site_builder_blocks_hero" ADD COLUMN "button_label" varchar;
  ALTER TABLE "site_builder_blocks_products" ADD COLUMN "title" varchar;
  ALTER TABLE "site_builder_blocks_products" ADD COLUMN "subtitle" varchar;
  ALTER TABLE "site_builder_blocks_products" ADD COLUMN "text" varchar;
  ALTER TABLE "site_builder_blocks_products" ADD COLUMN "button_label" varchar;
  ALTER TABLE "site_builder_blocks_applications" ADD COLUMN "title" varchar;
  ALTER TABLE "site_builder_blocks_applications" ADD COLUMN "subtitle" varchar;
  ALTER TABLE "site_builder_blocks_applications" ADD COLUMN "text" varchar;
  ALTER TABLE "site_builder_blocks_applications" ADD COLUMN "button_label" varchar;
  ALTER TABLE "site_builder_blocks_technology" ADD COLUMN "title" varchar;
  ALTER TABLE "site_builder_blocks_technology" ADD COLUMN "subtitle" varchar;
  ALTER TABLE "site_builder_blocks_technology" ADD COLUMN "text" varchar;
  ALTER TABLE "site_builder_blocks_technology" ADD COLUMN "button_label" varchar;
  ALTER TABLE "site_builder_blocks_process" ADD COLUMN "title" varchar;
  ALTER TABLE "site_builder_blocks_process" ADD COLUMN "subtitle" varchar;
  ALTER TABLE "site_builder_blocks_process" ADD COLUMN "text" varchar;
  ALTER TABLE "site_builder_blocks_process" ADD COLUMN "button_label" varchar;
  ALTER TABLE "site_builder_blocks_news" ADD COLUMN "title" varchar;
  ALTER TABLE "site_builder_blocks_news" ADD COLUMN "subtitle" varchar;
  ALTER TABLE "site_builder_blocks_news" ADD COLUMN "text" varchar;
  ALTER TABLE "site_builder_blocks_news" ADD COLUMN "button_label" varchar;
  ALTER TABLE "site_builder_blocks_cta" ADD COLUMN "title" varchar;
  ALTER TABLE "site_builder_blocks_cta" ADD COLUMN "subtitle" varchar;
  ALTER TABLE "site_builder_blocks_cta" ADD COLUMN "text" varchar;
  ALTER TABLE "site_builder_blocks_cta" ADD COLUMN "button_label" varchar;
  ALTER TABLE "site_builder_blocks_text" ADD COLUMN "title" varchar;
  ALTER TABLE "site_builder_blocks_text" ADD COLUMN "subtitle" varchar;
  ALTER TABLE "site_builder_blocks_text" ADD COLUMN "text" varchar;
  ALTER TABLE "site_builder_blocks_text" ADD COLUMN "button_label" varchar;
  ALTER TABLE "site_builder_blocks_image_text" ADD COLUMN "title" varchar;
  ALTER TABLE "site_builder_blocks_image_text" ADD COLUMN "subtitle" varchar;
  ALTER TABLE "site_builder_blocks_image_text" ADD COLUMN "text" varchar;
  ALTER TABLE "site_builder_blocks_image_text" ADD COLUMN "button_label" varchar;
  ALTER TABLE "site_builder_blocks_image" ADD COLUMN "title" varchar;
  ALTER TABLE "site_builder_blocks_image" ADD COLUMN "subtitle" varchar;
  ALTER TABLE "site_builder_blocks_image" ADD COLUMN "text" varchar;
  ALTER TABLE "site_builder_blocks_image" ADD COLUMN "button_label" varchar;
  ALTER TABLE "site_builder_navigation_children" ADD COLUMN "label" varchar;
  ALTER TABLE "site_builder_navigation" ADD COLUMN "label" varchar;
  ALTER TABLE "_site_builder_v_blocks_hero" ADD COLUMN "title" varchar;
  ALTER TABLE "_site_builder_v_blocks_hero" ADD COLUMN "subtitle" varchar;
  ALTER TABLE "_site_builder_v_blocks_hero" ADD COLUMN "text" varchar;
  ALTER TABLE "_site_builder_v_blocks_hero" ADD COLUMN "button_label" varchar;
  ALTER TABLE "_site_builder_v_blocks_products" ADD COLUMN "title" varchar;
  ALTER TABLE "_site_builder_v_blocks_products" ADD COLUMN "subtitle" varchar;
  ALTER TABLE "_site_builder_v_blocks_products" ADD COLUMN "text" varchar;
  ALTER TABLE "_site_builder_v_blocks_products" ADD COLUMN "button_label" varchar;
  ALTER TABLE "_site_builder_v_blocks_applications" ADD COLUMN "title" varchar;
  ALTER TABLE "_site_builder_v_blocks_applications" ADD COLUMN "subtitle" varchar;
  ALTER TABLE "_site_builder_v_blocks_applications" ADD COLUMN "text" varchar;
  ALTER TABLE "_site_builder_v_blocks_applications" ADD COLUMN "button_label" varchar;
  ALTER TABLE "_site_builder_v_blocks_technology" ADD COLUMN "title" varchar;
  ALTER TABLE "_site_builder_v_blocks_technology" ADD COLUMN "subtitle" varchar;
  ALTER TABLE "_site_builder_v_blocks_technology" ADD COLUMN "text" varchar;
  ALTER TABLE "_site_builder_v_blocks_technology" ADD COLUMN "button_label" varchar;
  ALTER TABLE "_site_builder_v_blocks_process" ADD COLUMN "title" varchar;
  ALTER TABLE "_site_builder_v_blocks_process" ADD COLUMN "subtitle" varchar;
  ALTER TABLE "_site_builder_v_blocks_process" ADD COLUMN "text" varchar;
  ALTER TABLE "_site_builder_v_blocks_process" ADD COLUMN "button_label" varchar;
  ALTER TABLE "_site_builder_v_blocks_news" ADD COLUMN "title" varchar;
  ALTER TABLE "_site_builder_v_blocks_news" ADD COLUMN "subtitle" varchar;
  ALTER TABLE "_site_builder_v_blocks_news" ADD COLUMN "text" varchar;
  ALTER TABLE "_site_builder_v_blocks_news" ADD COLUMN "button_label" varchar;
  ALTER TABLE "_site_builder_v_blocks_cta" ADD COLUMN "title" varchar;
  ALTER TABLE "_site_builder_v_blocks_cta" ADD COLUMN "subtitle" varchar;
  ALTER TABLE "_site_builder_v_blocks_cta" ADD COLUMN "text" varchar;
  ALTER TABLE "_site_builder_v_blocks_cta" ADD COLUMN "button_label" varchar;
  ALTER TABLE "_site_builder_v_blocks_text" ADD COLUMN "title" varchar;
  ALTER TABLE "_site_builder_v_blocks_text" ADD COLUMN "subtitle" varchar;
  ALTER TABLE "_site_builder_v_blocks_text" ADD COLUMN "text" varchar;
  ALTER TABLE "_site_builder_v_blocks_text" ADD COLUMN "button_label" varchar;
  ALTER TABLE "_site_builder_v_blocks_image_text" ADD COLUMN "title" varchar;
  ALTER TABLE "_site_builder_v_blocks_image_text" ADD COLUMN "subtitle" varchar;
  ALTER TABLE "_site_builder_v_blocks_image_text" ADD COLUMN "text" varchar;
  ALTER TABLE "_site_builder_v_blocks_image_text" ADD COLUMN "button_label" varchar;
  ALTER TABLE "_site_builder_v_blocks_image" ADD COLUMN "title" varchar;
  ALTER TABLE "_site_builder_v_blocks_image" ADD COLUMN "subtitle" varchar;
  ALTER TABLE "_site_builder_v_blocks_image" ADD COLUMN "text" varchar;
  ALTER TABLE "_site_builder_v_blocks_image" ADD COLUMN "button_label" varchar;
  ALTER TABLE "_site_builder_v_version_navigation_children" ADD COLUMN "label" varchar;
  ALTER TABLE "_site_builder_v_version_navigation" ADD COLUMN "label" varchar;
  ALTER TABLE "news" ADD CONSTRAINT "news_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_news_v" ADD CONSTRAINT "_news_v_parent_id_news_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."news"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_news_v" ADD CONSTRAINT "_news_v_version_image_id_media_id_fk" FOREIGN KEY ("version_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "news_publication_status_idx" ON "news" USING btree ("publication_status");
  CREATE UNIQUE INDEX "news_slug_idx" ON "news" USING btree ("slug");
  CREATE INDEX "news_image_idx" ON "news" USING btree ("image_id");
  CREATE INDEX "news_updated_at_idx" ON "news" USING btree ("updated_at");
  CREATE INDEX "news_created_at_idx" ON "news" USING btree ("created_at");
  CREATE INDEX "_news_v_parent_idx" ON "_news_v" USING btree ("parent_id");
  CREATE INDEX "_news_v_version_version_publication_status_idx" ON "_news_v" USING btree ("version_publication_status");
  CREATE INDEX "_news_v_version_version_slug_idx" ON "_news_v" USING btree ("version_slug");
  CREATE INDEX "_news_v_version_version_image_idx" ON "_news_v" USING btree ("version_image_id");
  CREATE INDEX "_news_v_version_version_updated_at_idx" ON "_news_v" USING btree ("version_updated_at");
  CREATE INDEX "_news_v_version_version_created_at_idx" ON "_news_v" USING btree ("version_created_at");
  CREATE INDEX "_news_v_created_at_idx" ON "_news_v" USING btree ("created_at");
  CREATE INDEX "_news_v_updated_at_idx" ON "_news_v" USING btree ("updated_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_news_fk" FOREIGN KEY ("news_id") REFERENCES "public"."news"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_news_id_idx" ON "payload_locked_documents_rels" USING btree ("news_id");
  ALTER TABLE "products" DROP COLUMN "sort_order";
  ALTER TABLE "_products_v" DROP COLUMN "version_sort_order";
  ALTER TABLE "series" DROP COLUMN "sort_order";
  ALTER TABLE "series" DROP COLUMN "hero_image_id";
  ALTER TABLE "_series_v" DROP COLUMN "version_sort_order";
  ALTER TABLE "_series_v" DROP COLUMN "version_hero_image_id";
  ALTER TABLE "media" DROP COLUMN "project_category";
  ALTER TABLE "media" DROP COLUMN "media_type";
  ALTER TABLE "media" DROP COLUMN "project_usage";
  ALTER TABLE "media" DROP COLUMN "resolution";
  ALTER TABLE "media" DROP COLUMN "aspect_ratio";
  ALTER TABLE "media" DROP COLUMN "filesize_formatted";
  ALTER TABLE "media" DROP COLUMN "duration";
  ALTER TABLE "media" DROP COLUMN "video_codec";
  ALTER TABLE "media" DROP COLUMN "video_bitrate";
  ALTER TABLE "media" DROP COLUMN "audio_channels";
  ALTER TABLE "media" DROP COLUMN "spec_compliance";
  ALTER TABLE "documents_rels" DROP COLUMN "series_id";
  ALTER TABLE "_documents_v_rels" DROP COLUMN "series_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "cross_brand_parts_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "part_records_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "part_queries_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "posts_id";
  ALTER TABLE "site_settings" DROP COLUMN "hero_cta_href";
  ALTER TABLE "site_settings" DROP COLUMN "hero_secondary_cta_href";
  ALTER TABLE "site_settings" DROP COLUMN "gtm_id";
  ALTER TABLE "site_settings" DROP COLUMN "ga4_id";
  ALTER TABLE "_site_settings_v" DROP COLUMN "version_hero_cta_href";
  ALTER TABLE "_site_settings_v" DROP COLUMN "version_hero_secondary_cta_href";
  ALTER TABLE "_site_settings_v" DROP COLUMN "version_gtm_id";
  ALTER TABLE "_site_settings_v" DROP COLUMN "version_ga4_id";
  ALTER TABLE "site_builder_blocks_hero" DROP COLUMN "secondary_button_u_r_l";
  ALTER TABLE "site_builder_blocks_products" DROP COLUMN "data_source_collection";
  ALTER TABLE "site_builder_blocks_products" DROP COLUMN "data_source_category";
  ALTER TABLE "site_builder_blocks_products" DROP COLUMN "data_source_limit";
  ALTER TABLE "site_builder" DROP COLUMN "og_image_id";
  ALTER TABLE "_site_builder_v_blocks_hero" DROP COLUMN "secondary_button_u_r_l";
  ALTER TABLE "_site_builder_v_blocks_products" DROP COLUMN "data_source_collection";
  ALTER TABLE "_site_builder_v_blocks_products" DROP COLUMN "data_source_category";
  ALTER TABLE "_site_builder_v_blocks_products" DROP COLUMN "data_source_limit";
  ALTER TABLE "_site_builder_v" DROP COLUMN "version_og_image_id";
  ALTER TABLE "_site_builder_v" DROP COLUMN "snapshot";
  ALTER TABLE "_site_builder_v" DROP COLUMN "published_locale";
  DROP TYPE "public"."_locales";
  DROP TYPE "public"."enum_cross_brand_parts_applications";
  DROP TYPE "public"."enum_cross_brand_parts_publication_status";
  DROP TYPE "public"."enum_cross_brand_parts_brand";
  DROP TYPE "public"."enum_cross_brand_parts_category";
  DROP TYPE "public"."enum__cross_brand_parts_v_version_applications";
  DROP TYPE "public"."enum__cross_brand_parts_v_version_publication_status";
  DROP TYPE "public"."enum__cross_brand_parts_v_version_brand";
  DROP TYPE "public"."enum__cross_brand_parts_v_version_category";
  DROP TYPE "public"."enum_part_records_publication_status";
  DROP TYPE "public"."enum_part_records_brand";
  DROP TYPE "public"."enum_part_records_category";
  DROP TYPE "public"."enum_part_records_verdict";
  DROP TYPE "public"."enum_part_queries_kind";
  DROP TYPE "public"."enum_part_queries_application";
  DROP TYPE "public"."enum_part_queries_status";
  DROP TYPE "public"."enum_series_applications_icon";
  DROP TYPE "public"."enum_series_table_columns_source";
  DROP TYPE "public"."enum__series_v_version_applications_icon";
  DROP TYPE "public"."enum__series_v_version_table_columns_source";
  DROP TYPE "public"."enum_media_project_category";
  DROP TYPE "public"."enum_media_media_type";
  DROP TYPE "public"."enum_posts_publication_status";
  DROP TYPE "public"."enum_posts_category";
  DROP TYPE "public"."enum__posts_v_version_publication_status";
  DROP TYPE "public"."enum__posts_v_version_category";
  DROP TYPE "public"."enum_site_builder_blocks_stats_tone";
  DROP TYPE "public"."enum_site_builder_blocks_stats_spacing";
  DROP TYPE "public"."enum_site_builder_blocks_stats_alignment";
  DROP TYPE "public"."enum_site_builder_blocks_products_data_source_collection";
  DROP TYPE "public"."enum_site_builder_blocks_products_data_source_category";
  DROP TYPE "public"."enum_site_builder_blocks_global_presence_tone";
  DROP TYPE "public"."enum_site_builder_blocks_global_presence_spacing";
  DROP TYPE "public"."enum_site_builder_blocks_global_presence_alignment";
  DROP TYPE "public"."enum_site_builder_blocks_feature_grid_tone";
  DROP TYPE "public"."enum_site_builder_blocks_feature_grid_spacing";
  DROP TYPE "public"."enum_site_builder_blocks_feature_grid_alignment";
  DROP TYPE "public"."enum_site_builder_blocks_product_grid_data_source_collection";
  DROP TYPE "public"."enum_site_builder_blocks_product_grid_data_source_category";
  DROP TYPE "public"."enum_site_builder_blocks_product_grid_tone";
  DROP TYPE "public"."enum_site_builder_blocks_product_grid_spacing";
  DROP TYPE "public"."enum_site_builder_blocks_product_grid_alignment";
  DROP TYPE "public"."enum_site_builder_blocks_marquee_tone";
  DROP TYPE "public"."enum_site_builder_blocks_marquee_spacing";
  DROP TYPE "public"."enum_site_builder_blocks_marquee_alignment";
  DROP TYPE "public"."enum_site_builder_blocks_lead_form_tone";
  DROP TYPE "public"."enum_site_builder_blocks_lead_form_spacing";
  DROP TYPE "public"."enum_site_builder_blocks_lead_form_alignment";
  DROP TYPE "public"."enum__site_builder_v_blocks_stats_tone";
  DROP TYPE "public"."enum__site_builder_v_blocks_stats_spacing";
  DROP TYPE "public"."enum__site_builder_v_blocks_stats_alignment";
  DROP TYPE "public"."enum__site_builder_v_blocks_products_data_source_collection";
  DROP TYPE "public"."enum__site_builder_v_blocks_products_data_source_category";
  DROP TYPE "public"."enum__site_builder_v_blocks_global_presence_tone";
  DROP TYPE "public"."enum__site_builder_v_blocks_global_presence_spacing";
  DROP TYPE "public"."enum__site_builder_v_blocks_global_presence_alignment";
  DROP TYPE "public"."enum__site_builder_v_blocks_feature_grid_tone";
  DROP TYPE "public"."enum__site_builder_v_blocks_feature_grid_spacing";
  DROP TYPE "public"."enum__site_builder_v_blocks_feature_grid_alignment";
  DROP TYPE "public"."enum__site_builder_v_blocks_product_grid_data_source_collection";
  DROP TYPE "public"."enum__site_builder_v_blocks_product_grid_data_source_category";
  DROP TYPE "public"."enum__site_builder_v_blocks_product_grid_tone";
  DROP TYPE "public"."enum__site_builder_v_blocks_product_grid_spacing";
  DROP TYPE "public"."enum__site_builder_v_blocks_product_grid_alignment";
  DROP TYPE "public"."enum__site_builder_v_blocks_marquee_tone";
  DROP TYPE "public"."enum__site_builder_v_blocks_marquee_spacing";
  DROP TYPE "public"."enum__site_builder_v_blocks_marquee_alignment";
  DROP TYPE "public"."enum__site_builder_v_blocks_lead_form_tone";
  DROP TYPE "public"."enum__site_builder_v_blocks_lead_form_spacing";
  DROP TYPE "public"."enum__site_builder_v_blocks_lead_form_alignment";
  DROP TYPE "public"."enum__site_builder_v_published_locale";`)
}
