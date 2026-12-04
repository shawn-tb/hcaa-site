import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "payload"."enum_pages_blocks_people_style" AS ENUM('portraits', 'names', 'timeline');
  CREATE TYPE "payload"."enum__pages_v_blocks_people_style" AS ENUM('portraits', 'names', 'timeline');
  CREATE TABLE "payload"."pages_blocks_pillars_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"text" varchar
  );
  
  CREATE TABLE "payload"."pages_blocks_pillars" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"lead" varchar,
  	"quote" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."pages_blocks_people_groups_people" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"alt_name" varchar,
  	"role" varchar,
  	"detail" varchar,
  	"photo_id" integer
  );
  
  CREATE TABLE "payload"."pages_blocks_people_groups" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar
  );
  
  CREATE TABLE "payload"."pages_blocks_people" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"style" "payload"."enum_pages_blocks_people_style" DEFAULT 'portraits',
  	"intro" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_pillars_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_pillars" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"lead" varchar,
  	"quote" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_people_groups_people" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"alt_name" varchar,
  	"role" varchar,
  	"detail" varchar,
  	"photo_id" integer,
  	"_uuid" varchar
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_people_groups" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_people" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"style" "payload"."enum__pages_v_blocks_people_style" DEFAULT 'portraits',
  	"intro" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  ALTER TABLE "payload"."pages_blocks_pillars_items" ADD CONSTRAINT "pages_blocks_pillars_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages_blocks_pillars"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_pillars" ADD CONSTRAINT "pages_blocks_pillars_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_people_groups_people" ADD CONSTRAINT "pages_blocks_people_groups_people_photo_id_media_id_fk" FOREIGN KEY ("photo_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_people_groups_people" ADD CONSTRAINT "pages_blocks_people_groups_people_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages_blocks_people_groups"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_people_groups" ADD CONSTRAINT "pages_blocks_people_groups_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages_blocks_people"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_people" ADD CONSTRAINT "pages_blocks_people_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_pillars_items" ADD CONSTRAINT "_pages_v_blocks_pillars_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v_blocks_pillars"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_pillars" ADD CONSTRAINT "_pages_v_blocks_pillars_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_people_groups_people" ADD CONSTRAINT "_pages_v_blocks_people_groups_people_photo_id_media_id_fk" FOREIGN KEY ("photo_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_people_groups_people" ADD CONSTRAINT "_pages_v_blocks_people_groups_people_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v_blocks_people_groups"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_people_groups" ADD CONSTRAINT "_pages_v_blocks_people_groups_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v_blocks_people"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_people" ADD CONSTRAINT "_pages_v_blocks_people_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_blocks_pillars_items_order_idx" ON "payload"."pages_blocks_pillars_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_pillars_items_parent_id_idx" ON "payload"."pages_blocks_pillars_items" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_pillars_items_locale_idx" ON "payload"."pages_blocks_pillars_items" USING btree ("_locale");
  CREATE INDEX "pages_blocks_pillars_order_idx" ON "payload"."pages_blocks_pillars" USING btree ("_order");
  CREATE INDEX "pages_blocks_pillars_parent_id_idx" ON "payload"."pages_blocks_pillars" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_pillars_path_idx" ON "payload"."pages_blocks_pillars" USING btree ("_path");
  CREATE INDEX "pages_blocks_pillars_locale_idx" ON "payload"."pages_blocks_pillars" USING btree ("_locale");
  CREATE INDEX "pages_blocks_people_groups_people_order_idx" ON "payload"."pages_blocks_people_groups_people" USING btree ("_order");
  CREATE INDEX "pages_blocks_people_groups_people_parent_id_idx" ON "payload"."pages_blocks_people_groups_people" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_people_groups_people_locale_idx" ON "payload"."pages_blocks_people_groups_people" USING btree ("_locale");
  CREATE INDEX "pages_blocks_people_groups_people_photo_idx" ON "payload"."pages_blocks_people_groups_people" USING btree ("photo_id");
  CREATE INDEX "pages_blocks_people_groups_order_idx" ON "payload"."pages_blocks_people_groups" USING btree ("_order");
  CREATE INDEX "pages_blocks_people_groups_parent_id_idx" ON "payload"."pages_blocks_people_groups" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_people_groups_locale_idx" ON "payload"."pages_blocks_people_groups" USING btree ("_locale");
  CREATE INDEX "pages_blocks_people_order_idx" ON "payload"."pages_blocks_people" USING btree ("_order");
  CREATE INDEX "pages_blocks_people_parent_id_idx" ON "payload"."pages_blocks_people" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_people_path_idx" ON "payload"."pages_blocks_people" USING btree ("_path");
  CREATE INDEX "pages_blocks_people_locale_idx" ON "payload"."pages_blocks_people" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_pillars_items_order_idx" ON "payload"."_pages_v_blocks_pillars_items" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_pillars_items_parent_id_idx" ON "payload"."_pages_v_blocks_pillars_items" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_pillars_items_locale_idx" ON "payload"."_pages_v_blocks_pillars_items" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_pillars_order_idx" ON "payload"."_pages_v_blocks_pillars" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_pillars_parent_id_idx" ON "payload"."_pages_v_blocks_pillars" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_pillars_path_idx" ON "payload"."_pages_v_blocks_pillars" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_pillars_locale_idx" ON "payload"."_pages_v_blocks_pillars" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_people_groups_people_order_idx" ON "payload"."_pages_v_blocks_people_groups_people" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_people_groups_people_parent_id_idx" ON "payload"."_pages_v_blocks_people_groups_people" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_people_groups_people_locale_idx" ON "payload"."_pages_v_blocks_people_groups_people" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_people_groups_people_photo_idx" ON "payload"."_pages_v_blocks_people_groups_people" USING btree ("photo_id");
  CREATE INDEX "_pages_v_blocks_people_groups_order_idx" ON "payload"."_pages_v_blocks_people_groups" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_people_groups_parent_id_idx" ON "payload"."_pages_v_blocks_people_groups" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_people_groups_locale_idx" ON "payload"."_pages_v_blocks_people_groups" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_people_order_idx" ON "payload"."_pages_v_blocks_people" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_people_parent_id_idx" ON "payload"."_pages_v_blocks_people" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_people_path_idx" ON "payload"."_pages_v_blocks_people" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_people_locale_idx" ON "payload"."_pages_v_blocks_people" USING btree ("_locale");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "payload"."pages_blocks_pillars_items" CASCADE;
  DROP TABLE "payload"."pages_blocks_pillars" CASCADE;
  DROP TABLE "payload"."pages_blocks_people_groups_people" CASCADE;
  DROP TABLE "payload"."pages_blocks_people_groups" CASCADE;
  DROP TABLE "payload"."pages_blocks_people" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_pillars_items" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_pillars" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_people_groups_people" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_people_groups" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_people" CASCADE;
  DROP TYPE "payload"."enum_pages_blocks_people_style";
  DROP TYPE "payload"."enum__pages_v_blocks_people_style";`)
}
