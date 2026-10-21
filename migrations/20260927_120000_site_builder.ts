import {type MigrateUpArgs,type MigrateDownArgs,sql} from '@payloadcms/db-postgres'
export async function up({db}:MigrateUpArgs){await db.execute(sql`
CREATE TYPE "public"."enum_site_builder_blocks_hero_tone" AS ENUM('inherit', 'white', 'muted', 'dark');
CREATE TYPE "public"."enum_site_builder_blocks_hero_spacing" AS ENUM('inherit', 'compact', 'normal', 'wide');
CREATE TYPE "public"."enum_site_builder_blocks_hero_alignment" AS ENUM('left', 'center');
CREATE TYPE "public"."enum_site_builder_blocks_products_tone" AS ENUM('inherit', 'white', 'muted', 'dark');
CREATE TYPE "public"."enum_site_builder_blocks_products_spacing" AS ENUM('inherit', 'compact', 'normal', 'wide');
CREATE TYPE "public"."enum_site_builder_blocks_products_alignment" AS ENUM('left', 'center');
CREATE TYPE "public"."enum_site_builder_blocks_applications_tone" AS ENUM('inherit', 'white', 'muted', 'dark');
CREATE TYPE "public"."enum_site_builder_blocks_applications_spacing" AS ENUM('inherit', 'compact', 'normal', 'wide');
CREATE TYPE "public"."enum_site_builder_blocks_applications_alignment" AS ENUM('left', 'center');
CREATE TYPE "public"."enum_site_builder_blocks_technology_tone" AS ENUM('inherit', 'white', 'muted', 'dark');
CREATE TYPE "public"."enum_site_builder_blocks_technology_spacing" AS ENUM('inherit', 'compact', 'normal', 'wide');
CREATE TYPE "public"."enum_site_builder_blocks_technology_alignment" AS ENUM('left', 'center');
CREATE TYPE "public"."enum_site_builder_blocks_process_tone" AS ENUM('inherit', 'white', 'muted', 'dark');
CREATE TYPE "public"."enum_site_builder_blocks_process_spacing" AS ENUM('inherit', 'compact', 'normal', 'wide');
CREATE TYPE "public"."enum_site_builder_blocks_process_alignment" AS ENUM('left', 'center');
CREATE TYPE "public"."enum_site_builder_blocks_news_tone" AS ENUM('inherit', 'white', 'muted', 'dark');
CREATE TYPE "public"."enum_site_builder_blocks_news_spacing" AS ENUM('inherit', 'compact', 'normal', 'wide');
CREATE TYPE "public"."enum_site_builder_blocks_news_alignment" AS ENUM('left', 'center');
CREATE TYPE "public"."enum_site_builder_blocks_cta_tone" AS ENUM('inherit', 'white', 'muted', 'dark');
CREATE TYPE "public"."enum_site_builder_blocks_cta_spacing" AS ENUM('inherit', 'compact', 'normal', 'wide');
CREATE TYPE "public"."enum_site_builder_blocks_cta_alignment" AS ENUM('left', 'center');
CREATE TYPE "public"."enum_site_builder_blocks_text_tone" AS ENUM('inherit', 'white', 'muted', 'dark');
CREATE TYPE "public"."enum_site_builder_blocks_text_spacing" AS ENUM('inherit', 'compact', 'normal', 'wide');
CREATE TYPE "public"."enum_site_builder_blocks_text_alignment" AS ENUM('left', 'center');
CREATE TYPE "public"."enum_site_builder_blocks_image_text_tone" AS ENUM('inherit', 'white', 'muted', 'dark');
CREATE TYPE "public"."enum_site_builder_blocks_image_text_spacing" AS ENUM('inherit', 'compact', 'normal', 'wide');
CREATE TYPE "public"."enum_site_builder_blocks_image_text_alignment" AS ENUM('left', 'center');
CREATE TYPE "public"."enum_site_builder_blocks_image_text_image_side" AS ENUM('left', 'right');
CREATE TYPE "public"."enum_site_builder_blocks_image_tone" AS ENUM('inherit', 'white', 'muted', 'dark');
CREATE TYPE "public"."enum_site_builder_blocks_image_spacing" AS ENUM('inherit', 'compact', 'normal', 'wide');
CREATE TYPE "public"."enum_site_builder_blocks_image_alignment" AS ENUM('left', 'center');
CREATE TYPE "public"."enum_site_builder_template" AS ENUM('inherit', 'dark-tech', 'default', 'minimal');
CREATE TYPE "public"."enum_site_builder_styles_heading_scale" AS ENUM('small', 'normal', 'large');
CREATE TYPE "public"."enum_site_builder_styles_font" AS ENUM('sans', 'serif');
CREATE TYPE "public"."enum_site_builder_status" AS ENUM('draft', 'published');
CREATE TYPE "public"."enum__site_builder_v_blocks_hero_tone" AS ENUM('inherit', 'white', 'muted', 'dark');
CREATE TYPE "public"."enum__site_builder_v_blocks_hero_spacing" AS ENUM('inherit', 'compact', 'normal', 'wide');
CREATE TYPE "public"."enum__site_builder_v_blocks_hero_alignment" AS ENUM('left', 'center');
CREATE TYPE "public"."enum__site_builder_v_blocks_products_tone" AS ENUM('inherit', 'white', 'muted', 'dark');
CREATE TYPE "public"."enum__site_builder_v_blocks_products_spacing" AS ENUM('inherit', 'compact', 'normal', 'wide');
CREATE TYPE "public"."enum__site_builder_v_blocks_products_alignment" AS ENUM('left', 'center');
CREATE TYPE "public"."enum__site_builder_v_blocks_applications_tone" AS ENUM('inherit', 'white', 'muted', 'dark');
CREATE TYPE "public"."enum__site_builder_v_blocks_applications_spacing" AS ENUM('inherit', 'compact', 'normal', 'wide');
CREATE TYPE "public"."enum__site_builder_v_blocks_applications_alignment" AS ENUM('left', 'center');
CREATE TYPE "public"."enum__site_builder_v_blocks_technology_tone" AS ENUM('inherit', 'white', 'muted', 'dark');
CREATE TYPE "public"."enum__site_builder_v_blocks_technology_spacing" AS ENUM('inherit', 'compact', 'normal', 'wide');
CREATE TYPE "public"."enum__site_builder_v_blocks_technology_alignment" AS ENUM('left', 'center');
CREATE TYPE "public"."enum__site_builder_v_blocks_process_tone" AS ENUM('inherit', 'white', 'muted', 'dark');
CREATE TYPE "public"."enum__site_builder_v_blocks_process_spacing" AS ENUM('inherit', 'compact', 'normal', 'wide');
CREATE TYPE "public"."enum__site_builder_v_blocks_process_alignment" AS ENUM('left', 'center');
CREATE TYPE "public"."enum__site_builder_v_blocks_news_tone" AS ENUM('inherit', 'white', 'muted', 'dark');
CREATE TYPE "public"."enum__site_builder_v_blocks_news_spacing" AS ENUM('inherit', 'compact', 'normal', 'wide');
CREATE TYPE "public"."enum__site_builder_v_blocks_news_alignment" AS ENUM('left', 'center');
CREATE TYPE "public"."enum__site_builder_v_blocks_cta_tone" AS ENUM('inherit', 'white', 'muted', 'dark');
CREATE TYPE "public"."enum__site_builder_v_blocks_cta_spacing" AS ENUM('inherit', 'compact', 'normal', 'wide');
CREATE TYPE "public"."enum__site_builder_v_blocks_cta_alignment" AS ENUM('left', 'center');
CREATE TYPE "public"."enum__site_builder_v_blocks_text_tone" AS ENUM('inherit', 'white', 'muted', 'dark');
CREATE TYPE "public"."enum__site_builder_v_blocks_text_spacing" AS ENUM('inherit', 'compact', 'normal', 'wide');
CREATE TYPE "public"."enum__site_builder_v_blocks_text_alignment" AS ENUM('left', 'center');
CREATE TYPE "public"."enum__site_builder_v_blocks_image_text_tone" AS ENUM('inherit', 'white', 'muted', 'dark');
CREATE TYPE "public"."enum__site_builder_v_blocks_image_text_spacing" AS ENUM('inherit', 'compact', 'normal', 'wide');
CREATE TYPE "public"."enum__site_builder_v_blocks_image_text_alignment" AS ENUM('left', 'center');
CREATE TYPE "public"."enum__site_builder_v_blocks_image_text_image_side" AS ENUM('left', 'right');
CREATE TYPE "public"."enum__site_builder_v_blocks_image_tone" AS ENUM('inherit', 'white', 'muted', 'dark');
CREATE TYPE "public"."enum__site_builder_v_blocks_image_spacing" AS ENUM('inherit', 'compact', 'normal', 'wide');
CREATE TYPE "public"."enum__site_builder_v_blocks_image_alignment" AS ENUM('left', 'center');
CREATE TYPE "public"."enum__site_builder_v_version_template" AS ENUM('inherit', 'dark-tech', 'default', 'minimal');
CREATE TYPE "public"."enum__site_builder_v_version_styles_heading_scale" AS ENUM('small', 'normal', 'large');
CREATE TYPE "public"."enum__site_builder_v_version_styles_font" AS ENUM('sans', 'serif');
CREATE TYPE "public"."enum__site_builder_v_version_status" AS ENUM('draft', 'published');
CREATE TABLE "site_builder_blocks_hero" (
	"_order" integer NOT NULL,
	"_parent_id" integer NOT NULL,
	"_path" text NOT NULL,
	"id" varchar PRIMARY KEY NOT NULL,
	"enabled" boolean DEFAULT true,
	"anchor" varchar,
	"title" varchar,
	"subtitle" varchar,
	"text" varchar,
	"image_id" integer,
	"button_label" varchar,
	"button_u_r_l" varchar,
	"tone" "enum_site_builder_blocks_hero_tone" DEFAULT 'inherit',
	"spacing" "enum_site_builder_blocks_hero_spacing" DEFAULT 'inherit',
	"alignment" "enum_site_builder_blocks_hero_alignment" DEFAULT 'left',
	"block_name" varchar
);

CREATE TABLE "site_builder_blocks_products" (
	"_order" integer NOT NULL,
	"_parent_id" integer NOT NULL,
	"_path" text NOT NULL,
	"id" varchar PRIMARY KEY NOT NULL,
	"enabled" boolean DEFAULT true,
	"anchor" varchar,
	"title" varchar,
	"subtitle" varchar,
	"text" varchar,
	"button_label" varchar,
	"button_u_r_l" varchar,
	"tone" "enum_site_builder_blocks_products_tone" DEFAULT 'inherit',
	"spacing" "enum_site_builder_blocks_products_spacing" DEFAULT 'inherit',
	"alignment" "enum_site_builder_blocks_products_alignment" DEFAULT 'left',
	"block_name" varchar
);

CREATE TABLE "site_builder_blocks_applications" (
	"_order" integer NOT NULL,
	"_parent_id" integer NOT NULL,
	"_path" text NOT NULL,
	"id" varchar PRIMARY KEY NOT NULL,
	"enabled" boolean DEFAULT true,
	"anchor" varchar,
	"title" varchar,
	"subtitle" varchar,
	"text" varchar,
	"button_label" varchar,
	"button_u_r_l" varchar,
	"tone" "enum_site_builder_blocks_applications_tone" DEFAULT 'inherit',
	"spacing" "enum_site_builder_blocks_applications_spacing" DEFAULT 'inherit',
	"alignment" "enum_site_builder_blocks_applications_alignment" DEFAULT 'left',
	"block_name" varchar
);

CREATE TABLE "site_builder_blocks_technology" (
	"_order" integer NOT NULL,
	"_parent_id" integer NOT NULL,
	"_path" text NOT NULL,
	"id" varchar PRIMARY KEY NOT NULL,
	"enabled" boolean DEFAULT true,
	"anchor" varchar,
	"title" varchar,
	"subtitle" varchar,
	"text" varchar,
	"button_label" varchar,
	"button_u_r_l" varchar,
	"tone" "enum_site_builder_blocks_technology_tone" DEFAULT 'inherit',
	"spacing" "enum_site_builder_blocks_technology_spacing" DEFAULT 'inherit',
	"alignment" "enum_site_builder_blocks_technology_alignment" DEFAULT 'left',
	"block_name" varchar
);

CREATE TABLE "site_builder_blocks_process" (
	"_order" integer NOT NULL,
	"_parent_id" integer NOT NULL,
	"_path" text NOT NULL,
	"id" varchar PRIMARY KEY NOT NULL,
	"enabled" boolean DEFAULT true,
	"anchor" varchar,
	"title" varchar,
	"subtitle" varchar,
	"text" varchar,
	"button_label" varchar,
	"button_u_r_l" varchar,
	"tone" "enum_site_builder_blocks_process_tone" DEFAULT 'inherit',
	"spacing" "enum_site_builder_blocks_process_spacing" DEFAULT 'inherit',
	"alignment" "enum_site_builder_blocks_process_alignment" DEFAULT 'left',
	"block_name" varchar
);

CREATE TABLE "site_builder_blocks_news" (
	"_order" integer NOT NULL,
	"_parent_id" integer NOT NULL,
	"_path" text NOT NULL,
	"id" varchar PRIMARY KEY NOT NULL,
	"enabled" boolean DEFAULT true,
	"anchor" varchar,
	"title" varchar,
	"subtitle" varchar,
	"text" varchar,
	"button_label" varchar,
	"button_u_r_l" varchar,
	"tone" "enum_site_builder_blocks_news_tone" DEFAULT 'inherit',
	"spacing" "enum_site_builder_blocks_news_spacing" DEFAULT 'inherit',
	"alignment" "enum_site_builder_blocks_news_alignment" DEFAULT 'left',
	"block_name" varchar
);

CREATE TABLE "site_builder_blocks_cta" (
	"_order" integer NOT NULL,
	"_parent_id" integer NOT NULL,
	"_path" text NOT NULL,
	"id" varchar PRIMARY KEY NOT NULL,
	"enabled" boolean DEFAULT true,
	"anchor" varchar,
	"title" varchar,
	"subtitle" varchar,
	"text" varchar,
	"button_label" varchar,
	"button_u_r_l" varchar,
	"tone" "enum_site_builder_blocks_cta_tone" DEFAULT 'inherit',
	"spacing" "enum_site_builder_blocks_cta_spacing" DEFAULT 'inherit',
	"alignment" "enum_site_builder_blocks_cta_alignment" DEFAULT 'left',
	"block_name" varchar
);

CREATE TABLE "site_builder_blocks_text" (
	"_order" integer NOT NULL,
	"_parent_id" integer NOT NULL,
	"_path" text NOT NULL,
	"id" varchar PRIMARY KEY NOT NULL,
	"enabled" boolean DEFAULT true,
	"anchor" varchar,
	"title" varchar,
	"subtitle" varchar,
	"text" varchar,
	"button_label" varchar,
	"button_u_r_l" varchar,
	"tone" "enum_site_builder_blocks_text_tone" DEFAULT 'inherit',
	"spacing" "enum_site_builder_blocks_text_spacing" DEFAULT 'inherit',
	"alignment" "enum_site_builder_blocks_text_alignment" DEFAULT 'left',
	"block_name" varchar
);

CREATE TABLE "site_builder_blocks_image_text" (
	"_order" integer NOT NULL,
	"_parent_id" integer NOT NULL,
	"_path" text NOT NULL,
	"id" varchar PRIMARY KEY NOT NULL,
	"enabled" boolean DEFAULT true,
	"anchor" varchar,
	"title" varchar,
	"subtitle" varchar,
	"text" varchar,
	"image_id" integer,
	"button_label" varchar,
	"button_u_r_l" varchar,
	"tone" "enum_site_builder_blocks_image_text_tone" DEFAULT 'inherit',
	"spacing" "enum_site_builder_blocks_image_text_spacing" DEFAULT 'inherit',
	"alignment" "enum_site_builder_blocks_image_text_alignment" DEFAULT 'left',
	"image_side" "enum_site_builder_blocks_image_text_image_side" DEFAULT 'left',
	"block_name" varchar
);

CREATE TABLE "site_builder_blocks_image" (
	"_order" integer NOT NULL,
	"_parent_id" integer NOT NULL,
	"_path" text NOT NULL,
	"id" varchar PRIMARY KEY NOT NULL,
	"enabled" boolean DEFAULT true,
	"anchor" varchar,
	"title" varchar,
	"subtitle" varchar,
	"text" varchar,
	"image_id" integer,
	"button_label" varchar,
	"button_u_r_l" varchar,
	"tone" "enum_site_builder_blocks_image_tone" DEFAULT 'inherit',
	"spacing" "enum_site_builder_blocks_image_spacing" DEFAULT 'inherit',
	"alignment" "enum_site_builder_blocks_image_alignment" DEFAULT 'left',
	"block_name" varchar
);

CREATE TABLE "site_builder_navigation_children" (
	"_order" integer NOT NULL,
	"_parent_id" varchar NOT NULL,
	"id" varchar PRIMARY KEY NOT NULL,
	"label" varchar,
	"url" varchar
);

CREATE TABLE "site_builder_navigation" (
	"_order" integer NOT NULL,
	"_parent_id" integer NOT NULL,
	"id" varchar PRIMARY KEY NOT NULL,
	"label" varchar,
	"url" varchar
);

CREATE TABLE "site_builder" (
	"id" serial PRIMARY KEY NOT NULL,
	"enabled" boolean DEFAULT false,
	"template" "enum_site_builder_template" DEFAULT 'inherit',
	"custom_styles" boolean DEFAULT false,
	"styles_primary" varchar DEFAULT '#0065a8',
	"styles_accent" varchar DEFAULT '#eab44d',
	"styles_background" varchar DEFAULT '#ffffff',
	"styles_font_size" numeric DEFAULT 16,
	"styles_heading_scale" "enum_site_builder_styles_heading_scale" DEFAULT 'normal',
	"styles_content_width" numeric DEFAULT 1320,
	"styles_section_spacing" numeric DEFAULT 80,
	"styles_font" "enum_site_builder_styles_font" DEFAULT 'sans',
	"custom_navigation" boolean DEFAULT false,
	"_status" "enum_site_builder_status" DEFAULT 'draft',
	"updated_at" timestamp(3) with time zone,
	"created_at" timestamp(3) with time zone
);

CREATE TABLE "_site_builder_v_blocks_hero" (
	"_order" integer NOT NULL,
	"_parent_id" integer NOT NULL,
	"_path" text NOT NULL,
	"id" serial PRIMARY KEY NOT NULL,
	"enabled" boolean DEFAULT true,
	"anchor" varchar,
	"title" varchar,
	"subtitle" varchar,
	"text" varchar,
	"image_id" integer,
	"button_label" varchar,
	"button_u_r_l" varchar,
	"tone" "enum__site_builder_v_blocks_hero_tone" DEFAULT 'inherit',
	"spacing" "enum__site_builder_v_blocks_hero_spacing" DEFAULT 'inherit',
	"alignment" "enum__site_builder_v_blocks_hero_alignment" DEFAULT 'left',
	"_uuid" varchar,
	"block_name" varchar
);

CREATE TABLE "_site_builder_v_blocks_products" (
	"_order" integer NOT NULL,
	"_parent_id" integer NOT NULL,
	"_path" text NOT NULL,
	"id" serial PRIMARY KEY NOT NULL,
	"enabled" boolean DEFAULT true,
	"anchor" varchar,
	"title" varchar,
	"subtitle" varchar,
	"text" varchar,
	"button_label" varchar,
	"button_u_r_l" varchar,
	"tone" "enum__site_builder_v_blocks_products_tone" DEFAULT 'inherit',
	"spacing" "enum__site_builder_v_blocks_products_spacing" DEFAULT 'inherit',
	"alignment" "enum__site_builder_v_blocks_products_alignment" DEFAULT 'left',
	"_uuid" varchar,
	"block_name" varchar
);

CREATE TABLE "_site_builder_v_blocks_applications" (
	"_order" integer NOT NULL,
	"_parent_id" integer NOT NULL,
	"_path" text NOT NULL,
	"id" serial PRIMARY KEY NOT NULL,
	"enabled" boolean DEFAULT true,
	"anchor" varchar,
	"title" varchar,
	"subtitle" varchar,
	"text" varchar,
	"button_label" varchar,
	"button_u_r_l" varchar,
	"tone" "enum__site_builder_v_blocks_applications_tone" DEFAULT 'inherit',
	"spacing" "enum__site_builder_v_blocks_applications_spacing" DEFAULT 'inherit',
	"alignment" "enum__site_builder_v_blocks_applications_alignment" DEFAULT 'left',
	"_uuid" varchar,
	"block_name" varchar
);

CREATE TABLE "_site_builder_v_blocks_technology" (
	"_order" integer NOT NULL,
	"_parent_id" integer NOT NULL,
	"_path" text NOT NULL,
	"id" serial PRIMARY KEY NOT NULL,
	"enabled" boolean DEFAULT true,
	"anchor" varchar,
	"title" varchar,
	"subtitle" varchar,
	"text" varchar,
	"button_label" varchar,
	"button_u_r_l" varchar,
	"tone" "enum__site_builder_v_blocks_technology_tone" DEFAULT 'inherit',
	"spacing" "enum__site_builder_v_blocks_technology_spacing" DEFAULT 'inherit',
	"alignment" "enum__site_builder_v_blocks_technology_alignment" DEFAULT 'left',
	"_uuid" varchar,
	"block_name" varchar
);

CREATE TABLE "_site_builder_v_blocks_process" (
	"_order" integer NOT NULL,
	"_parent_id" integer NOT NULL,
	"_path" text NOT NULL,
	"id" serial PRIMARY KEY NOT NULL,
	"enabled" boolean DEFAULT true,
	"anchor" varchar,
	"title" varchar,
	"subtitle" varchar,
	"text" varchar,
	"button_label" varchar,
	"button_u_r_l" varchar,
	"tone" "enum__site_builder_v_blocks_process_tone" DEFAULT 'inherit',
	"spacing" "enum__site_builder_v_blocks_process_spacing" DEFAULT 'inherit',
	"alignment" "enum__site_builder_v_blocks_process_alignment" DEFAULT 'left',
	"_uuid" varchar,
	"block_name" varchar
);

CREATE TABLE "_site_builder_v_blocks_news" (
	"_order" integer NOT NULL,
	"_parent_id" integer NOT NULL,
	"_path" text NOT NULL,
	"id" serial PRIMARY KEY NOT NULL,
	"enabled" boolean DEFAULT true,
	"anchor" varchar,
	"title" varchar,
	"subtitle" varchar,
	"text" varchar,
	"button_label" varchar,
	"button_u_r_l" varchar,
	"tone" "enum__site_builder_v_blocks_news_tone" DEFAULT 'inherit',
	"spacing" "enum__site_builder_v_blocks_news_spacing" DEFAULT 'inherit',
	"alignment" "enum__site_builder_v_blocks_news_alignment" DEFAULT 'left',
	"_uuid" varchar,
	"block_name" varchar
);

CREATE TABLE "_site_builder_v_blocks_cta" (
	"_order" integer NOT NULL,
	"_parent_id" integer NOT NULL,
	"_path" text NOT NULL,
	"id" serial PRIMARY KEY NOT NULL,
	"enabled" boolean DEFAULT true,
	"anchor" varchar,
	"title" varchar,
	"subtitle" varchar,
	"text" varchar,
	"button_label" varchar,
	"button_u_r_l" varchar,
	"tone" "enum__site_builder_v_blocks_cta_tone" DEFAULT 'inherit',
	"spacing" "enum__site_builder_v_blocks_cta_spacing" DEFAULT 'inherit',
	"alignment" "enum__site_builder_v_blocks_cta_alignment" DEFAULT 'left',
	"_uuid" varchar,
	"block_name" varchar
);

CREATE TABLE "_site_builder_v_blocks_text" (
	"_order" integer NOT NULL,
	"_parent_id" integer NOT NULL,
	"_path" text NOT NULL,
	"id" serial PRIMARY KEY NOT NULL,
	"enabled" boolean DEFAULT true,
	"anchor" varchar,
	"title" varchar,
	"subtitle" varchar,
	"text" varchar,
	"button_label" varchar,
	"button_u_r_l" varchar,
	"tone" "enum__site_builder_v_blocks_text_tone" DEFAULT 'inherit',
	"spacing" "enum__site_builder_v_blocks_text_spacing" DEFAULT 'inherit',
	"alignment" "enum__site_builder_v_blocks_text_alignment" DEFAULT 'left',
	"_uuid" varchar,
	"block_name" varchar
);

CREATE TABLE "_site_builder_v_blocks_image_text" (
	"_order" integer NOT NULL,
	"_parent_id" integer NOT NULL,
	"_path" text NOT NULL,
	"id" serial PRIMARY KEY NOT NULL,
	"enabled" boolean DEFAULT true,
	"anchor" varchar,
	"title" varchar,
	"subtitle" varchar,
	"text" varchar,
	"image_id" integer,
	"button_label" varchar,
	"button_u_r_l" varchar,
	"tone" "enum__site_builder_v_blocks_image_text_tone" DEFAULT 'inherit',
	"spacing" "enum__site_builder_v_blocks_image_text_spacing" DEFAULT 'inherit',
	"alignment" "enum__site_builder_v_blocks_image_text_alignment" DEFAULT 'left',
	"image_side" "enum__site_builder_v_blocks_image_text_image_side" DEFAULT 'left',
	"_uuid" varchar,
	"block_name" varchar
);

CREATE TABLE "_site_builder_v_blocks_image" (
	"_order" integer NOT NULL,
	"_parent_id" integer NOT NULL,
	"_path" text NOT NULL,
	"id" serial PRIMARY KEY NOT NULL,
	"enabled" boolean DEFAULT true,
	"anchor" varchar,
	"title" varchar,
	"subtitle" varchar,
	"text" varchar,
	"image_id" integer,
	"button_label" varchar,
	"button_u_r_l" varchar,
	"tone" "enum__site_builder_v_blocks_image_tone" DEFAULT 'inherit',
	"spacing" "enum__site_builder_v_blocks_image_spacing" DEFAULT 'inherit',
	"alignment" "enum__site_builder_v_blocks_image_alignment" DEFAULT 'left',
	"_uuid" varchar,
	"block_name" varchar
);

CREATE TABLE "_site_builder_v_version_navigation_children" (
	"_order" integer NOT NULL,
	"_parent_id" integer NOT NULL,
	"id" serial PRIMARY KEY NOT NULL,
	"label" varchar,
	"url" varchar,
	"_uuid" varchar
);

CREATE TABLE "_site_builder_v_version_navigation" (
	"_order" integer NOT NULL,
	"_parent_id" integer NOT NULL,
	"id" serial PRIMARY KEY NOT NULL,
	"label" varchar,
	"url" varchar,
	"_uuid" varchar
);

CREATE TABLE "_site_builder_v" (
	"id" serial PRIMARY KEY NOT NULL,
	"version_enabled" boolean DEFAULT false,
	"version_template" "enum__site_builder_v_version_template" DEFAULT 'inherit',
	"version_custom_styles" boolean DEFAULT false,
	"version_styles_primary" varchar DEFAULT '#0065a8',
	"version_styles_accent" varchar DEFAULT '#eab44d',
	"version_styles_background" varchar DEFAULT '#ffffff',
	"version_styles_font_size" numeric DEFAULT 16,
	"version_styles_heading_scale" "enum__site_builder_v_version_styles_heading_scale" DEFAULT 'normal',
	"version_styles_content_width" numeric DEFAULT 1320,
	"version_styles_section_spacing" numeric DEFAULT 80,
	"version_styles_font" "enum__site_builder_v_version_styles_font" DEFAULT 'sans',
	"version_custom_navigation" boolean DEFAULT false,
	"version__status" "enum__site_builder_v_version_status" DEFAULT 'draft',
	"version_updated_at" timestamp(3) with time zone,
	"version_created_at" timestamp(3) with time zone,
	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
	"latest" boolean
);

ALTER TABLE "site_builder_blocks_hero" ADD CONSTRAINT "site_builder_blocks_hero_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "site_builder_blocks_hero" ADD CONSTRAINT "site_builder_blocks_hero_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_builder"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "site_builder_blocks_products" ADD CONSTRAINT "site_builder_blocks_products_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_builder"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "site_builder_blocks_applications" ADD CONSTRAINT "site_builder_blocks_applications_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_builder"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "site_builder_blocks_technology" ADD CONSTRAINT "site_builder_blocks_technology_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_builder"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "site_builder_blocks_process" ADD CONSTRAINT "site_builder_blocks_process_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_builder"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "site_builder_blocks_news" ADD CONSTRAINT "site_builder_blocks_news_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_builder"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "site_builder_blocks_cta" ADD CONSTRAINT "site_builder_blocks_cta_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_builder"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "site_builder_blocks_text" ADD CONSTRAINT "site_builder_blocks_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_builder"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "site_builder_blocks_image_text" ADD CONSTRAINT "site_builder_blocks_image_text_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "site_builder_blocks_image_text" ADD CONSTRAINT "site_builder_blocks_image_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_builder"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "site_builder_blocks_image" ADD CONSTRAINT "site_builder_blocks_image_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "site_builder_blocks_image" ADD CONSTRAINT "site_builder_blocks_image_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_builder"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "site_builder_navigation_children" ADD CONSTRAINT "site_builder_navigation_children_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_builder_navigation"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "site_builder_navigation" ADD CONSTRAINT "site_builder_navigation_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_builder"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "_site_builder_v_blocks_hero" ADD CONSTRAINT "_site_builder_v_blocks_hero_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "_site_builder_v_blocks_hero" ADD CONSTRAINT "_site_builder_v_blocks_hero_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_builder_v"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "_site_builder_v_blocks_products" ADD CONSTRAINT "_site_builder_v_blocks_products_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_builder_v"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "_site_builder_v_blocks_applications" ADD CONSTRAINT "_site_builder_v_blocks_applications_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_builder_v"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "_site_builder_v_blocks_technology" ADD CONSTRAINT "_site_builder_v_blocks_technology_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_builder_v"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "_site_builder_v_blocks_process" ADD CONSTRAINT "_site_builder_v_blocks_process_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_builder_v"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "_site_builder_v_blocks_news" ADD CONSTRAINT "_site_builder_v_blocks_news_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_builder_v"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "_site_builder_v_blocks_cta" ADD CONSTRAINT "_site_builder_v_blocks_cta_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_builder_v"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "_site_builder_v_blocks_text" ADD CONSTRAINT "_site_builder_v_blocks_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_builder_v"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "_site_builder_v_blocks_image_text" ADD CONSTRAINT "_site_builder_v_blocks_image_text_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "_site_builder_v_blocks_image_text" ADD CONSTRAINT "_site_builder_v_blocks_image_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_builder_v"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "_site_builder_v_blocks_image" ADD CONSTRAINT "_site_builder_v_blocks_image_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "_site_builder_v_blocks_image" ADD CONSTRAINT "_site_builder_v_blocks_image_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_builder_v"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "_site_builder_v_version_navigation_children" ADD CONSTRAINT "_site_builder_v_version_navigation_children_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_builder_v_version_navigation"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "_site_builder_v_version_navigation" ADD CONSTRAINT "_site_builder_v_version_navigation_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_builder_v"("id") ON DELETE cascade ON UPDATE no action;
CREATE INDEX "site_builder_blocks_hero_order_idx" ON "site_builder_blocks_hero" USING btree ("_order");
CREATE INDEX "site_builder_blocks_hero_parent_id_idx" ON "site_builder_blocks_hero" USING btree ("_parent_id");
CREATE INDEX "site_builder_blocks_hero_path_idx" ON "site_builder_blocks_hero" USING btree ("_path");
CREATE INDEX "site_builder_blocks_hero_image_idx" ON "site_builder_blocks_hero" USING btree ("image_id");
CREATE INDEX "site_builder_blocks_products_order_idx" ON "site_builder_blocks_products" USING btree ("_order");
CREATE INDEX "site_builder_blocks_products_parent_id_idx" ON "site_builder_blocks_products" USING btree ("_parent_id");
CREATE INDEX "site_builder_blocks_products_path_idx" ON "site_builder_blocks_products" USING btree ("_path");
CREATE INDEX "site_builder_blocks_applications_order_idx" ON "site_builder_blocks_applications" USING btree ("_order");
CREATE INDEX "site_builder_blocks_applications_parent_id_idx" ON "site_builder_blocks_applications" USING btree ("_parent_id");
CREATE INDEX "site_builder_blocks_applications_path_idx" ON "site_builder_blocks_applications" USING btree ("_path");
CREATE INDEX "site_builder_blocks_technology_order_idx" ON "site_builder_blocks_technology" USING btree ("_order");
CREATE INDEX "site_builder_blocks_technology_parent_id_idx" ON "site_builder_blocks_technology" USING btree ("_parent_id");
CREATE INDEX "site_builder_blocks_technology_path_idx" ON "site_builder_blocks_technology" USING btree ("_path");
CREATE INDEX "site_builder_blocks_process_order_idx" ON "site_builder_blocks_process" USING btree ("_order");
CREATE INDEX "site_builder_blocks_process_parent_id_idx" ON "site_builder_blocks_process" USING btree ("_parent_id");
CREATE INDEX "site_builder_blocks_process_path_idx" ON "site_builder_blocks_process" USING btree ("_path");
CREATE INDEX "site_builder_blocks_news_order_idx" ON "site_builder_blocks_news" USING btree ("_order");
CREATE INDEX "site_builder_blocks_news_parent_id_idx" ON "site_builder_blocks_news" USING btree ("_parent_id");
CREATE INDEX "site_builder_blocks_news_path_idx" ON "site_builder_blocks_news" USING btree ("_path");
CREATE INDEX "site_builder_blocks_cta_order_idx" ON "site_builder_blocks_cta" USING btree ("_order");
CREATE INDEX "site_builder_blocks_cta_parent_id_idx" ON "site_builder_blocks_cta" USING btree ("_parent_id");
CREATE INDEX "site_builder_blocks_cta_path_idx" ON "site_builder_blocks_cta" USING btree ("_path");
CREATE INDEX "site_builder_blocks_text_order_idx" ON "site_builder_blocks_text" USING btree ("_order");
CREATE INDEX "site_builder_blocks_text_parent_id_idx" ON "site_builder_blocks_text" USING btree ("_parent_id");
CREATE INDEX "site_builder_blocks_text_path_idx" ON "site_builder_blocks_text" USING btree ("_path");
CREATE INDEX "site_builder_blocks_image_text_order_idx" ON "site_builder_blocks_image_text" USING btree ("_order");
CREATE INDEX "site_builder_blocks_image_text_parent_id_idx" ON "site_builder_blocks_image_text" USING btree ("_parent_id");
CREATE INDEX "site_builder_blocks_image_text_path_idx" ON "site_builder_blocks_image_text" USING btree ("_path");
CREATE INDEX "site_builder_blocks_image_text_image_idx" ON "site_builder_blocks_image_text" USING btree ("image_id");
CREATE INDEX "site_builder_blocks_image_order_idx" ON "site_builder_blocks_image" USING btree ("_order");
CREATE INDEX "site_builder_blocks_image_parent_id_idx" ON "site_builder_blocks_image" USING btree ("_parent_id");
CREATE INDEX "site_builder_blocks_image_path_idx" ON "site_builder_blocks_image" USING btree ("_path");
CREATE INDEX "site_builder_blocks_image_image_idx" ON "site_builder_blocks_image" USING btree ("image_id");
CREATE INDEX "site_builder_navigation_children_order_idx" ON "site_builder_navigation_children" USING btree ("_order");
CREATE INDEX "site_builder_navigation_children_parent_id_idx" ON "site_builder_navigation_children" USING btree ("_parent_id");
CREATE INDEX "site_builder_navigation_order_idx" ON "site_builder_navigation" USING btree ("_order");
CREATE INDEX "site_builder_navigation_parent_id_idx" ON "site_builder_navigation" USING btree ("_parent_id");
CREATE INDEX "site_builder__status_idx" ON "site_builder" USING btree ("_status");
CREATE INDEX "_site_builder_v_blocks_hero_order_idx" ON "_site_builder_v_blocks_hero" USING btree ("_order");
CREATE INDEX "_site_builder_v_blocks_hero_parent_id_idx" ON "_site_builder_v_blocks_hero" USING btree ("_parent_id");
CREATE INDEX "_site_builder_v_blocks_hero_path_idx" ON "_site_builder_v_blocks_hero" USING btree ("_path");
CREATE INDEX "_site_builder_v_blocks_hero_image_idx" ON "_site_builder_v_blocks_hero" USING btree ("image_id");
CREATE INDEX "_site_builder_v_blocks_products_order_idx" ON "_site_builder_v_blocks_products" USING btree ("_order");
CREATE INDEX "_site_builder_v_blocks_products_parent_id_idx" ON "_site_builder_v_blocks_products" USING btree ("_parent_id");
CREATE INDEX "_site_builder_v_blocks_products_path_idx" ON "_site_builder_v_blocks_products" USING btree ("_path");
CREATE INDEX "_site_builder_v_blocks_applications_order_idx" ON "_site_builder_v_blocks_applications" USING btree ("_order");
CREATE INDEX "_site_builder_v_blocks_applications_parent_id_idx" ON "_site_builder_v_blocks_applications" USING btree ("_parent_id");
CREATE INDEX "_site_builder_v_blocks_applications_path_idx" ON "_site_builder_v_blocks_applications" USING btree ("_path");
CREATE INDEX "_site_builder_v_blocks_technology_order_idx" ON "_site_builder_v_blocks_technology" USING btree ("_order");
CREATE INDEX "_site_builder_v_blocks_technology_parent_id_idx" ON "_site_builder_v_blocks_technology" USING btree ("_parent_id");
CREATE INDEX "_site_builder_v_blocks_technology_path_idx" ON "_site_builder_v_blocks_technology" USING btree ("_path");
CREATE INDEX "_site_builder_v_blocks_process_order_idx" ON "_site_builder_v_blocks_process" USING btree ("_order");
CREATE INDEX "_site_builder_v_blocks_process_parent_id_idx" ON "_site_builder_v_blocks_process" USING btree ("_parent_id");
CREATE INDEX "_site_builder_v_blocks_process_path_idx" ON "_site_builder_v_blocks_process" USING btree ("_path");
CREATE INDEX "_site_builder_v_blocks_news_order_idx" ON "_site_builder_v_blocks_news" USING btree ("_order");
CREATE INDEX "_site_builder_v_blocks_news_parent_id_idx" ON "_site_builder_v_blocks_news" USING btree ("_parent_id");
CREATE INDEX "_site_builder_v_blocks_news_path_idx" ON "_site_builder_v_blocks_news" USING btree ("_path");
CREATE INDEX "_site_builder_v_blocks_cta_order_idx" ON "_site_builder_v_blocks_cta" USING btree ("_order");
CREATE INDEX "_site_builder_v_blocks_cta_parent_id_idx" ON "_site_builder_v_blocks_cta" USING btree ("_parent_id");
CREATE INDEX "_site_builder_v_blocks_cta_path_idx" ON "_site_builder_v_blocks_cta" USING btree ("_path");
CREATE INDEX "_site_builder_v_blocks_text_order_idx" ON "_site_builder_v_blocks_text" USING btree ("_order");
CREATE INDEX "_site_builder_v_blocks_text_parent_id_idx" ON "_site_builder_v_blocks_text" USING btree ("_parent_id");
CREATE INDEX "_site_builder_v_blocks_text_path_idx" ON "_site_builder_v_blocks_text" USING btree ("_path");
CREATE INDEX "_site_builder_v_blocks_image_text_order_idx" ON "_site_builder_v_blocks_image_text" USING btree ("_order");
CREATE INDEX "_site_builder_v_blocks_image_text_parent_id_idx" ON "_site_builder_v_blocks_image_text" USING btree ("_parent_id");
CREATE INDEX "_site_builder_v_blocks_image_text_path_idx" ON "_site_builder_v_blocks_image_text" USING btree ("_path");
CREATE INDEX "_site_builder_v_blocks_image_text_image_idx" ON "_site_builder_v_blocks_image_text" USING btree ("image_id");
CREATE INDEX "_site_builder_v_blocks_image_order_idx" ON "_site_builder_v_blocks_image" USING btree ("_order");
CREATE INDEX "_site_builder_v_blocks_image_parent_id_idx" ON "_site_builder_v_blocks_image" USING btree ("_parent_id");
CREATE INDEX "_site_builder_v_blocks_image_path_idx" ON "_site_builder_v_blocks_image" USING btree ("_path");
CREATE INDEX "_site_builder_v_blocks_image_image_idx" ON "_site_builder_v_blocks_image" USING btree ("image_id");
CREATE INDEX "_site_builder_v_version_navigation_children_order_idx" ON "_site_builder_v_version_navigation_children" USING btree ("_order");
CREATE INDEX "_site_builder_v_version_navigation_children_parent_id_idx" ON "_site_builder_v_version_navigation_children" USING btree ("_parent_id");
CREATE INDEX "_site_builder_v_version_navigation_order_idx" ON "_site_builder_v_version_navigation" USING btree ("_order");
CREATE INDEX "_site_builder_v_version_navigation_parent_id_idx" ON "_site_builder_v_version_navigation" USING btree ("_parent_id");
CREATE INDEX "_site_builder_v_version_version__status_idx" ON "_site_builder_v" USING btree ("version__status");
CREATE INDEX "_site_builder_v_created_at_idx" ON "_site_builder_v" USING btree ("created_at");
CREATE INDEX "_site_builder_v_updated_at_idx" ON "_site_builder_v" USING btree ("updated_at");
CREATE INDEX "_site_builder_v_latest_idx" ON "_site_builder_v" USING btree ("latest");
`)}
export async function down({db}:MigrateDownArgs){throw new Error('Business migration contains business records. Restore the verified database and file backup instead of deleting them.')}
