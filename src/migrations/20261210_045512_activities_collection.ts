import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "payload"."enum_pages_blocks_activity_list_groups_type" AS ENUM('sports', 'arts');
  CREATE TYPE "payload"."enum__pages_v_blocks_activity_list_groups_type" AS ENUM('sports', 'arts');
  CREATE TYPE "payload"."enum_activities_languages" AS ENUM('en', 'zh');
  CREATE TYPE "payload"."enum_activities_type" AS ENUM('sports', 'arts');
  CREATE TYPE "payload"."enum_activities_status" AS ENUM('draft', 'published');
  CREATE TYPE "payload"."enum__activities_v_version_languages" AS ENUM('en', 'zh');
  CREATE TYPE "payload"."enum__activities_v_version_type" AS ENUM('sports', 'arts');
  CREATE TYPE "payload"."enum__activities_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "payload"."enum__activities_v_published_locale" AS ENUM('en', 'zh');
  CREATE TABLE "payload"."activities_languages" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "payload"."enum_activities_languages",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "payload"."activities" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"hero_image_id" integer,
  	"contact_email" varchar,
  	"type" "payload"."enum_activities_type" DEFAULT 'sports',
  	"wp_id" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "payload"."enum_activities_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "payload"."activities_locales" (
  	"title" varchar,
  	"schedule" varchar,
  	"venue" varchar,
  	"content" jsonb,
  	"meta_title" varchar,
  	"meta_image_id" integer,
  	"meta_description" varchar,
  	"generate_slug" boolean DEFAULT true,
  	"slug" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."_activities_v_version_languages" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "payload"."enum__activities_v_version_languages",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "payload"."_activities_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_hero_image_id" integer,
  	"version_contact_email" varchar,
  	"version_type" "payload"."enum__activities_v_version_type" DEFAULT 'sports',
  	"version_wp_id" numeric,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "payload"."enum__activities_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "payload"."enum__activities_v_published_locale",
  	"latest" boolean,
  	"autosave" boolean
  );
  
  CREATE TABLE "payload"."_activities_v_locales" (
  	"version_title" varchar,
  	"version_schedule" varchar,
  	"version_venue" varchar,
  	"version_content" jsonb,
  	"version_meta_title" varchar,
  	"version_meta_image_id" integer,
  	"version_meta_description" varchar,
  	"version_generate_slug" boolean DEFAULT true,
  	"version_slug" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  ALTER TABLE "payload"."pages_blocks_activity_list_groups" DROP CONSTRAINT "pages_blocks_activity_list_groups_category_id_categories_id_fk";
  
  ALTER TABLE "payload"."_pages_v_blocks_activity_list_groups" DROP CONSTRAINT "_pages_v_blocks_activity_list_groups_category_id_ca_38ef0436_fk";
  
  DROP INDEX "payload"."pages_blocks_activity_list_groups_category_idx";
  DROP INDEX "payload"."_pages_v_blocks_activity_list_groups_category_idx";
  ALTER TABLE "payload"."pages_blocks_activity_list_groups" ADD COLUMN "type" "payload"."enum_pages_blocks_activity_list_groups_type";
  ALTER TABLE "payload"."_pages_v_blocks_activity_list_groups" ADD COLUMN "type" "payload"."enum__pages_v_blocks_activity_list_groups_type";
  ALTER TABLE "payload"."redirects_rels" ADD COLUMN "activities_id" integer;
  ALTER TABLE "payload"."payload_locked_documents_rels" ADD COLUMN "activities_id" integer;
  ALTER TABLE "payload"."activities_languages" ADD CONSTRAINT "activities_languages_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "payload"."activities"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."activities" ADD CONSTRAINT "activities_hero_image_id_media_id_fk" FOREIGN KEY ("hero_image_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."activities_locales" ADD CONSTRAINT "activities_locales_meta_image_id_media_id_fk" FOREIGN KEY ("meta_image_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."activities_locales" ADD CONSTRAINT "activities_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."activities"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_activities_v_version_languages" ADD CONSTRAINT "_activities_v_version_languages_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "payload"."_activities_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_activities_v" ADD CONSTRAINT "_activities_v_parent_id_activities_id_fk" FOREIGN KEY ("parent_id") REFERENCES "payload"."activities"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_activities_v" ADD CONSTRAINT "_activities_v_version_hero_image_id_media_id_fk" FOREIGN KEY ("version_hero_image_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_activities_v_locales" ADD CONSTRAINT "_activities_v_locales_version_meta_image_id_media_id_fk" FOREIGN KEY ("version_meta_image_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_activities_v_locales" ADD CONSTRAINT "_activities_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_activities_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "activities_languages_order_idx" ON "payload"."activities_languages" USING btree ("order");
  CREATE INDEX "activities_languages_parent_idx" ON "payload"."activities_languages" USING btree ("parent_id");
  CREATE INDEX "activities_languages_value_idx" ON "payload"."activities_languages" USING btree ("value");
  CREATE INDEX "activities_hero_image_idx" ON "payload"."activities" USING btree ("hero_image_id");
  CREATE INDEX "activities_type_idx" ON "payload"."activities" USING btree ("type");
  CREATE INDEX "activities_wp_id_idx" ON "payload"."activities" USING btree ("wp_id");
  CREATE INDEX "activities_updated_at_idx" ON "payload"."activities" USING btree ("updated_at");
  CREATE INDEX "activities_created_at_idx" ON "payload"."activities" USING btree ("created_at");
  CREATE INDEX "activities__status_idx" ON "payload"."activities" USING btree ("_status");
  CREATE INDEX "activities_meta_meta_image_idx" ON "payload"."activities_locales" USING btree ("meta_image_id");
  CREATE INDEX "activities_slug_idx" ON "payload"."activities_locales" USING btree ("slug","_locale");
  CREATE UNIQUE INDEX "activities_locales_locale_parent_id_unique" ON "payload"."activities_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "activities_locales_parent_id_idx" ON "payload"."activities_locales" USING btree ("_parent_id");
  CREATE INDEX "_activities_v_version_languages_order_idx" ON "payload"."_activities_v_version_languages" USING btree ("order");
  CREATE INDEX "_activities_v_version_languages_parent_idx" ON "payload"."_activities_v_version_languages" USING btree ("parent_id");
  CREATE INDEX "_activities_v_version_languages_value_idx" ON "payload"."_activities_v_version_languages" USING btree ("value");
  CREATE INDEX "_activities_v_parent_idx" ON "payload"."_activities_v" USING btree ("parent_id");
  CREATE INDEX "_activities_v_version_version_hero_image_idx" ON "payload"."_activities_v" USING btree ("version_hero_image_id");
  CREATE INDEX "_activities_v_version_version_type_idx" ON "payload"."_activities_v" USING btree ("version_type");
  CREATE INDEX "_activities_v_version_version_wp_id_idx" ON "payload"."_activities_v" USING btree ("version_wp_id");
  CREATE INDEX "_activities_v_version_version_updated_at_idx" ON "payload"."_activities_v" USING btree ("version_updated_at");
  CREATE INDEX "_activities_v_version_version_created_at_idx" ON "payload"."_activities_v" USING btree ("version_created_at");
  CREATE INDEX "_activities_v_version_version__status_idx" ON "payload"."_activities_v" USING btree ("version__status");
  CREATE INDEX "_activities_v_created_at_idx" ON "payload"."_activities_v" USING btree ("created_at");
  CREATE INDEX "_activities_v_updated_at_idx" ON "payload"."_activities_v" USING btree ("updated_at");
  CREATE INDEX "_activities_v_snapshot_idx" ON "payload"."_activities_v" USING btree ("snapshot");
  CREATE INDEX "_activities_v_published_locale_idx" ON "payload"."_activities_v" USING btree ("published_locale");
  CREATE INDEX "_activities_v_latest_idx" ON "payload"."_activities_v" USING btree ("latest");
  CREATE INDEX "_activities_v_autosave_idx" ON "payload"."_activities_v" USING btree ("autosave");
  CREATE INDEX "_activities_v_version_meta_version_meta_image_idx" ON "payload"."_activities_v_locales" USING btree ("version_meta_image_id");
  CREATE INDEX "_activities_v_version_version_slug_idx" ON "payload"."_activities_v_locales" USING btree ("version_slug","_locale");
  CREATE UNIQUE INDEX "_activities_v_locales_locale_parent_id_unique" ON "payload"."_activities_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_activities_v_locales_parent_id_idx" ON "payload"."_activities_v_locales" USING btree ("_parent_id");
  ALTER TABLE "payload"."redirects_rels" ADD CONSTRAINT "redirects_rels_activities_fk" FOREIGN KEY ("activities_id") REFERENCES "payload"."activities"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_activities_fk" FOREIGN KEY ("activities_id") REFERENCES "payload"."activities"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "redirects_rels_activities_id_idx" ON "payload"."redirects_rels" USING btree ("activities_id");
  CREATE INDEX "payload_locked_documents_rels_activities_id_idx" ON "payload"."payload_locked_documents_rels" USING btree ("activities_id");
  UPDATE "payload"."pages_blocks_activity_list_groups" g SET "type" = c."slug"::text::"payload"."enum_pages_blocks_activity_list_groups_type" FROM "payload"."categories" c WHERE c."id" = g."category_id" AND c."slug" IN ('sports', 'arts');
  UPDATE "payload"."_pages_v_blocks_activity_list_groups" g SET "type" = c."slug"::text::"payload"."enum__pages_v_blocks_activity_list_groups_type" FROM "payload"."categories" c WHERE c."id" = g."category_id" AND c."slug" IN ('sports', 'arts');
  ALTER TABLE "payload"."pages_blocks_activity_list_groups" DROP COLUMN "category_id";
  ALTER TABLE "payload"."_pages_v_blocks_activity_list_groups" DROP COLUMN "category_id";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "payload"."activities_languages" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "payload"."activities" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "payload"."activities_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "payload"."_activities_v_version_languages" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "payload"."_activities_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "payload"."_activities_v_locales" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "payload"."activities_languages" CASCADE;
  DROP TABLE "payload"."activities" CASCADE;
  DROP TABLE "payload"."activities_locales" CASCADE;
  DROP TABLE "payload"."_activities_v_version_languages" CASCADE;
  DROP TABLE "payload"."_activities_v" CASCADE;
  DROP TABLE "payload"."_activities_v_locales" CASCADE;
  ALTER TABLE "payload"."redirects_rels" DROP CONSTRAINT "redirects_rels_activities_fk";
  
  ALTER TABLE "payload"."payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_activities_fk";
  
  DROP INDEX "payload"."redirects_rels_activities_id_idx";
  DROP INDEX "payload"."payload_locked_documents_rels_activities_id_idx";
  ALTER TABLE "payload"."pages_blocks_activity_list_groups" ADD COLUMN "category_id" integer;
  ALTER TABLE "payload"."_pages_v_blocks_activity_list_groups" ADD COLUMN "category_id" integer;
  ALTER TABLE "payload"."pages_blocks_activity_list_groups" ADD CONSTRAINT "pages_blocks_activity_list_groups_category_id_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "payload"."categories"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_activity_list_groups" ADD CONSTRAINT "_pages_v_blocks_activity_list_groups_category_id_ca_38ef0436_fk" FOREIGN KEY ("category_id") REFERENCES "payload"."categories"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "pages_blocks_activity_list_groups_category_idx" ON "payload"."pages_blocks_activity_list_groups" USING btree ("category_id");
  CREATE INDEX "_pages_v_blocks_activity_list_groups_category_idx" ON "payload"."_pages_v_blocks_activity_list_groups" USING btree ("category_id");
  ALTER TABLE "payload"."pages_blocks_activity_list_groups" DROP COLUMN "type";
  ALTER TABLE "payload"."_pages_v_blocks_activity_list_groups" DROP COLUMN "type";
  ALTER TABLE "payload"."redirects_rels" DROP COLUMN "activities_id";
  ALTER TABLE "payload"."payload_locked_documents_rels" DROP COLUMN "activities_id";
  DROP TYPE "payload"."enum_pages_blocks_activity_list_groups_type";
  DROP TYPE "payload"."enum__pages_v_blocks_activity_list_groups_type";
  DROP TYPE "payload"."enum_activities_languages";
  DROP TYPE "payload"."enum_activities_type";
  DROP TYPE "payload"."enum_activities_status";
  DROP TYPE "payload"."enum__activities_v_version_languages";
  DROP TYPE "payload"."enum__activities_v_version_type";
  DROP TYPE "payload"."enum__activities_v_version_status";
  DROP TYPE "payload"."enum__activities_v_published_locale";`)
}
