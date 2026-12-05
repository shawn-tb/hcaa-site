import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "payload"."enum_pages_blocks_contact_channels_kind" AS ENUM('email', 'phone', 'whatsapp');
  CREATE TYPE "payload"."enum__pages_v_blocks_contact_channels_kind" AS ENUM('email', 'phone', 'whatsapp');
  CREATE TABLE "payload"."pages_blocks_contact_channels" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"kind" "payload"."enum_pages_blocks_contact_channels_kind",
  	"label" varchar,
  	"value" varchar
  );
  
  CREATE TABLE "payload"."pages_blocks_contact_hours" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"days" varchar,
  	"time" varchar
  );
  
  CREATE TABLE "payload"."pages_blocks_contact" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"intro" varchar,
  	"address" varchar,
  	"map_query" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_contact_channels" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"kind" "payload"."enum__pages_v_blocks_contact_channels_kind",
  	"label" varchar,
  	"value" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_contact_hours" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"days" varchar,
  	"time" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_contact" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"intro" varchar,
  	"address" varchar,
  	"map_query" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  ALTER TABLE "payload"."pages_blocks_contact_channels" ADD CONSTRAINT "pages_blocks_contact_channels_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages_blocks_contact"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_contact_hours" ADD CONSTRAINT "pages_blocks_contact_hours_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages_blocks_contact"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_contact" ADD CONSTRAINT "pages_blocks_contact_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_contact_channels" ADD CONSTRAINT "_pages_v_blocks_contact_channels_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v_blocks_contact"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_contact_hours" ADD CONSTRAINT "_pages_v_blocks_contact_hours_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v_blocks_contact"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_contact" ADD CONSTRAINT "_pages_v_blocks_contact_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_blocks_contact_channels_order_idx" ON "payload"."pages_blocks_contact_channels" USING btree ("_order");
  CREATE INDEX "pages_blocks_contact_channels_parent_id_idx" ON "payload"."pages_blocks_contact_channels" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_contact_channels_locale_idx" ON "payload"."pages_blocks_contact_channels" USING btree ("_locale");
  CREATE INDEX "pages_blocks_contact_hours_order_idx" ON "payload"."pages_blocks_contact_hours" USING btree ("_order");
  CREATE INDEX "pages_blocks_contact_hours_parent_id_idx" ON "payload"."pages_blocks_contact_hours" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_contact_hours_locale_idx" ON "payload"."pages_blocks_contact_hours" USING btree ("_locale");
  CREATE INDEX "pages_blocks_contact_order_idx" ON "payload"."pages_blocks_contact" USING btree ("_order");
  CREATE INDEX "pages_blocks_contact_parent_id_idx" ON "payload"."pages_blocks_contact" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_contact_path_idx" ON "payload"."pages_blocks_contact" USING btree ("_path");
  CREATE INDEX "pages_blocks_contact_locale_idx" ON "payload"."pages_blocks_contact" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_contact_channels_order_idx" ON "payload"."_pages_v_blocks_contact_channels" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_contact_channels_parent_id_idx" ON "payload"."_pages_v_blocks_contact_channels" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_contact_channels_locale_idx" ON "payload"."_pages_v_blocks_contact_channels" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_contact_hours_order_idx" ON "payload"."_pages_v_blocks_contact_hours" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_contact_hours_parent_id_idx" ON "payload"."_pages_v_blocks_contact_hours" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_contact_hours_locale_idx" ON "payload"."_pages_v_blocks_contact_hours" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_contact_order_idx" ON "payload"."_pages_v_blocks_contact" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_contact_parent_id_idx" ON "payload"."_pages_v_blocks_contact" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_contact_path_idx" ON "payload"."_pages_v_blocks_contact" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_contact_locale_idx" ON "payload"."_pages_v_blocks_contact" USING btree ("_locale");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "payload"."pages_blocks_contact_channels" CASCADE;
  DROP TABLE "payload"."pages_blocks_contact_hours" CASCADE;
  DROP TABLE "payload"."pages_blocks_contact" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_contact_channels" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_contact_hours" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_contact" CASCADE;
  DROP TYPE "payload"."enum_pages_blocks_contact_channels_kind";
  DROP TYPE "payload"."enum__pages_v_blocks_contact_channels_kind";`)
}
