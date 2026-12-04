import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "payload"."enum_pages_blocks_hero_banner_height" AS ENUM('large', 'medium', 'small');
  CREATE TYPE "payload"."enum_pages_blocks_hero_banner_focus" AS ENUM('top', 'center', 'bottom');
  CREATE TYPE "payload"."enum_pages_blocks_cta_band_link_type" AS ENUM('reference', 'custom');
  CREATE TYPE "payload"."enum_pages_blocks_feature_cards_cards_link_type" AS ENUM('reference', 'custom');
  CREATE TYPE "payload"."enum__pages_v_blocks_hero_banner_height" AS ENUM('large', 'medium', 'small');
  CREATE TYPE "payload"."enum__pages_v_blocks_hero_banner_focus" AS ENUM('top', 'center', 'bottom');
  CREATE TYPE "payload"."enum__pages_v_blocks_cta_band_link_type" AS ENUM('reference', 'custom');
  CREATE TYPE "payload"."enum__pages_v_blocks_feature_cards_cards_link_type" AS ENUM('reference', 'custom');
  CREATE TYPE "payload"."enum_header_nav_items_sub_items_link_type" AS ENUM('reference', 'custom');
  CREATE TABLE "payload"."pages_blocks_hero_banner" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"height" "payload"."enum_pages_blocks_hero_banner_height" DEFAULT 'large',
  	"focus" "payload"."enum_pages_blocks_hero_banner_focus" DEFAULT 'top',
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."pages_blocks_cta_band" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"link_type" "payload"."enum_pages_blocks_cta_band_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_url" varchar,
  	"link_label" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."pages_blocks_feature_cards_cards" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"title" varchar,
  	"text" varchar,
  	"link_type" "payload"."enum_pages_blocks_feature_cards_cards_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_url" varchar
  );
  
  CREATE TABLE "payload"."pages_blocks_feature_cards" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"overlap_previous" boolean DEFAULT true,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."pages_blocks_latest_news" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar DEFAULT 'Latest News',
  	"count" numeric DEFAULT 5,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_hero_banner" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"height" "payload"."enum__pages_v_blocks_hero_banner_height" DEFAULT 'large',
  	"focus" "payload"."enum__pages_v_blocks_hero_banner_focus" DEFAULT 'top',
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_cta_band" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"link_type" "payload"."enum__pages_v_blocks_cta_band_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_url" varchar,
  	"link_label" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_feature_cards_cards" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"title" varchar,
  	"text" varchar,
  	"link_type" "payload"."enum__pages_v_blocks_feature_cards_cards_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_url" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_feature_cards" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"overlap_previous" boolean DEFAULT true,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_latest_news" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar DEFAULT 'Latest News',
  	"count" numeric DEFAULT 5,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."header_nav_items_sub_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"link_type" "payload"."enum_header_nav_items_sub_items_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_url" varchar,
  	"link_label" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."footer_locales" (
  	"address_title" varchar DEFAULT 'Address',
  	"links_title" varchar DEFAULT 'Other Links',
  	"news_title" varchar DEFAULT 'Latest News',
  	"address" varchar DEFAULT '681 Bukit Timah Road #02-01
  Singapore 269782',
  	"copyright" varchar DEFAULT '© Copyright - Hwa Chong Alumni Association',
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  DROP INDEX "payload"."header_rels_pages_id_idx";
  DROP INDEX "payload"."header_rels_posts_id_idx";
  DROP INDEX "payload"."footer_rels_pages_id_idx";
  DROP INDEX "payload"."footer_rels_posts_id_idx";
  ALTER TABLE "payload"."header_nav_items" ADD COLUMN "_locale" "payload"."_locales" NOT NULL;
  ALTER TABLE "payload"."header_rels" ADD COLUMN "locale" "payload"."_locales";
  ALTER TABLE "payload"."footer_nav_items" ADD COLUMN "_locale" "payload"."_locales" NOT NULL;
  ALTER TABLE "payload"."footer_rels" ADD COLUMN "locale" "payload"."_locales";
  ALTER TABLE "payload"."pages_blocks_hero_banner" ADD CONSTRAINT "pages_blocks_hero_banner_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_hero_banner" ADD CONSTRAINT "pages_blocks_hero_banner_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_cta_band" ADD CONSTRAINT "pages_blocks_cta_band_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_feature_cards_cards" ADD CONSTRAINT "pages_blocks_feature_cards_cards_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_feature_cards_cards" ADD CONSTRAINT "pages_blocks_feature_cards_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages_blocks_feature_cards"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_feature_cards" ADD CONSTRAINT "pages_blocks_feature_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_latest_news" ADD CONSTRAINT "pages_blocks_latest_news_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_hero_banner" ADD CONSTRAINT "_pages_v_blocks_hero_banner_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_hero_banner" ADD CONSTRAINT "_pages_v_blocks_hero_banner_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_cta_band" ADD CONSTRAINT "_pages_v_blocks_cta_band_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_feature_cards_cards" ADD CONSTRAINT "_pages_v_blocks_feature_cards_cards_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_feature_cards_cards" ADD CONSTRAINT "_pages_v_blocks_feature_cards_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v_blocks_feature_cards"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_feature_cards" ADD CONSTRAINT "_pages_v_blocks_feature_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_latest_news" ADD CONSTRAINT "_pages_v_blocks_latest_news_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."header_nav_items_sub_items" ADD CONSTRAINT "header_nav_items_sub_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."header_nav_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."footer_locales" ADD CONSTRAINT "footer_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."footer"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_blocks_hero_banner_order_idx" ON "payload"."pages_blocks_hero_banner" USING btree ("_order");
  CREATE INDEX "pages_blocks_hero_banner_parent_id_idx" ON "payload"."pages_blocks_hero_banner" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_hero_banner_path_idx" ON "payload"."pages_blocks_hero_banner" USING btree ("_path");
  CREATE INDEX "pages_blocks_hero_banner_locale_idx" ON "payload"."pages_blocks_hero_banner" USING btree ("_locale");
  CREATE INDEX "pages_blocks_hero_banner_image_idx" ON "payload"."pages_blocks_hero_banner" USING btree ("image_id");
  CREATE INDEX "pages_blocks_cta_band_order_idx" ON "payload"."pages_blocks_cta_band" USING btree ("_order");
  CREATE INDEX "pages_blocks_cta_band_parent_id_idx" ON "payload"."pages_blocks_cta_band" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_cta_band_path_idx" ON "payload"."pages_blocks_cta_band" USING btree ("_path");
  CREATE INDEX "pages_blocks_cta_band_locale_idx" ON "payload"."pages_blocks_cta_band" USING btree ("_locale");
  CREATE INDEX "pages_blocks_feature_cards_cards_order_idx" ON "payload"."pages_blocks_feature_cards_cards" USING btree ("_order");
  CREATE INDEX "pages_blocks_feature_cards_cards_parent_id_idx" ON "payload"."pages_blocks_feature_cards_cards" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_feature_cards_cards_locale_idx" ON "payload"."pages_blocks_feature_cards_cards" USING btree ("_locale");
  CREATE INDEX "pages_blocks_feature_cards_cards_image_idx" ON "payload"."pages_blocks_feature_cards_cards" USING btree ("image_id");
  CREATE INDEX "pages_blocks_feature_cards_order_idx" ON "payload"."pages_blocks_feature_cards" USING btree ("_order");
  CREATE INDEX "pages_blocks_feature_cards_parent_id_idx" ON "payload"."pages_blocks_feature_cards" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_feature_cards_path_idx" ON "payload"."pages_blocks_feature_cards" USING btree ("_path");
  CREATE INDEX "pages_blocks_feature_cards_locale_idx" ON "payload"."pages_blocks_feature_cards" USING btree ("_locale");
  CREATE INDEX "pages_blocks_latest_news_order_idx" ON "payload"."pages_blocks_latest_news" USING btree ("_order");
  CREATE INDEX "pages_blocks_latest_news_parent_id_idx" ON "payload"."pages_blocks_latest_news" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_latest_news_path_idx" ON "payload"."pages_blocks_latest_news" USING btree ("_path");
  CREATE INDEX "pages_blocks_latest_news_locale_idx" ON "payload"."pages_blocks_latest_news" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_hero_banner_order_idx" ON "payload"."_pages_v_blocks_hero_banner" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_hero_banner_parent_id_idx" ON "payload"."_pages_v_blocks_hero_banner" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_hero_banner_path_idx" ON "payload"."_pages_v_blocks_hero_banner" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_hero_banner_locale_idx" ON "payload"."_pages_v_blocks_hero_banner" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_hero_banner_image_idx" ON "payload"."_pages_v_blocks_hero_banner" USING btree ("image_id");
  CREATE INDEX "_pages_v_blocks_cta_band_order_idx" ON "payload"."_pages_v_blocks_cta_band" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_cta_band_parent_id_idx" ON "payload"."_pages_v_blocks_cta_band" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_cta_band_path_idx" ON "payload"."_pages_v_blocks_cta_band" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_cta_band_locale_idx" ON "payload"."_pages_v_blocks_cta_band" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_feature_cards_cards_order_idx" ON "payload"."_pages_v_blocks_feature_cards_cards" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_feature_cards_cards_parent_id_idx" ON "payload"."_pages_v_blocks_feature_cards_cards" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_feature_cards_cards_locale_idx" ON "payload"."_pages_v_blocks_feature_cards_cards" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_feature_cards_cards_image_idx" ON "payload"."_pages_v_blocks_feature_cards_cards" USING btree ("image_id");
  CREATE INDEX "_pages_v_blocks_feature_cards_order_idx" ON "payload"."_pages_v_blocks_feature_cards" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_feature_cards_parent_id_idx" ON "payload"."_pages_v_blocks_feature_cards" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_feature_cards_path_idx" ON "payload"."_pages_v_blocks_feature_cards" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_feature_cards_locale_idx" ON "payload"."_pages_v_blocks_feature_cards" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_latest_news_order_idx" ON "payload"."_pages_v_blocks_latest_news" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_latest_news_parent_id_idx" ON "payload"."_pages_v_blocks_latest_news" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_latest_news_path_idx" ON "payload"."_pages_v_blocks_latest_news" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_latest_news_locale_idx" ON "payload"."_pages_v_blocks_latest_news" USING btree ("_locale");
  CREATE INDEX "header_nav_items_sub_items_order_idx" ON "payload"."header_nav_items_sub_items" USING btree ("_order");
  CREATE INDEX "header_nav_items_sub_items_parent_id_idx" ON "payload"."header_nav_items_sub_items" USING btree ("_parent_id");
  CREATE INDEX "header_nav_items_sub_items_locale_idx" ON "payload"."header_nav_items_sub_items" USING btree ("_locale");
  CREATE UNIQUE INDEX "footer_locales_locale_parent_id_unique" ON "payload"."footer_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "footer_locales_parent_id_idx" ON "payload"."footer_locales" USING btree ("_parent_id");
  CREATE INDEX "header_nav_items_locale_idx" ON "payload"."header_nav_items" USING btree ("_locale");
  CREATE INDEX "header_rels_locale_idx" ON "payload"."header_rels" USING btree ("locale");
  CREATE INDEX "footer_nav_items_locale_idx" ON "payload"."footer_nav_items" USING btree ("_locale");
  CREATE INDEX "footer_rels_locale_idx" ON "payload"."footer_rels" USING btree ("locale");
  CREATE INDEX "header_rels_pages_id_idx" ON "payload"."header_rels" USING btree ("pages_id","locale");
  CREATE INDEX "header_rels_posts_id_idx" ON "payload"."header_rels" USING btree ("posts_id","locale");
  CREATE INDEX "footer_rels_pages_id_idx" ON "payload"."footer_rels" USING btree ("pages_id","locale");
  CREATE INDEX "footer_rels_posts_id_idx" ON "payload"."footer_rels" USING btree ("posts_id","locale");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "payload"."pages_blocks_hero_banner" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "payload"."pages_blocks_cta_band" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "payload"."pages_blocks_feature_cards_cards" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "payload"."pages_blocks_feature_cards" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "payload"."pages_blocks_latest_news" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "payload"."_pages_v_blocks_hero_banner" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "payload"."_pages_v_blocks_cta_band" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "payload"."_pages_v_blocks_feature_cards_cards" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "payload"."_pages_v_blocks_feature_cards" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "payload"."_pages_v_blocks_latest_news" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "payload"."header_nav_items_sub_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "payload"."footer_locales" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "payload"."pages_blocks_hero_banner" CASCADE;
  DROP TABLE "payload"."pages_blocks_cta_band" CASCADE;
  DROP TABLE "payload"."pages_blocks_feature_cards_cards" CASCADE;
  DROP TABLE "payload"."pages_blocks_feature_cards" CASCADE;
  DROP TABLE "payload"."pages_blocks_latest_news" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_hero_banner" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_cta_band" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_feature_cards_cards" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_feature_cards" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_latest_news" CASCADE;
  DROP TABLE "payload"."header_nav_items_sub_items" CASCADE;
  DROP TABLE "payload"."footer_locales" CASCADE;
  DROP INDEX "payload"."header_nav_items_locale_idx";
  DROP INDEX "payload"."header_rels_locale_idx";
  DROP INDEX "payload"."footer_nav_items_locale_idx";
  DROP INDEX "payload"."footer_rels_locale_idx";
  DROP INDEX "payload"."header_rels_pages_id_idx";
  DROP INDEX "payload"."header_rels_posts_id_idx";
  DROP INDEX "payload"."footer_rels_pages_id_idx";
  DROP INDEX "payload"."footer_rels_posts_id_idx";
  CREATE INDEX "header_rels_pages_id_idx" ON "payload"."header_rels" USING btree ("pages_id");
  CREATE INDEX "header_rels_posts_id_idx" ON "payload"."header_rels" USING btree ("posts_id");
  CREATE INDEX "footer_rels_pages_id_idx" ON "payload"."footer_rels" USING btree ("pages_id");
  CREATE INDEX "footer_rels_posts_id_idx" ON "payload"."footer_rels" USING btree ("posts_id");
  ALTER TABLE "payload"."header_nav_items" DROP COLUMN "_locale";
  ALTER TABLE "payload"."header_rels" DROP COLUMN "locale";
  ALTER TABLE "payload"."footer_nav_items" DROP COLUMN "_locale";
  ALTER TABLE "payload"."footer_rels" DROP COLUMN "locale";
  DROP TYPE "payload"."enum_pages_blocks_hero_banner_height";
  DROP TYPE "payload"."enum_pages_blocks_hero_banner_focus";
  DROP TYPE "payload"."enum_pages_blocks_cta_band_link_type";
  DROP TYPE "payload"."enum_pages_blocks_feature_cards_cards_link_type";
  DROP TYPE "payload"."enum__pages_v_blocks_hero_banner_height";
  DROP TYPE "payload"."enum__pages_v_blocks_hero_banner_focus";
  DROP TYPE "payload"."enum__pages_v_blocks_cta_band_link_type";
  DROP TYPE "payload"."enum__pages_v_blocks_feature_cards_cards_link_type";
  DROP TYPE "payload"."enum_header_nav_items_sub_items_link_type";`)
}
