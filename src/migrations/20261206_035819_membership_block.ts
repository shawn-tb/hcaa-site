import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "payload"."pages_blocks_membership_types_points" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"included" boolean DEFAULT true
  );
  
  CREATE TABLE "payload"."pages_blocks_membership_types" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"other_name" varchar,
  	"featured" boolean,
  	"who" varchar,
  	"eligible" varchar,
  	"fee" varchar,
  	"fee_note" varchar
  );
  
  CREATE TABLE "payload"."pages_blocks_membership_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"text" varchar
  );
  
  CREATE TABLE "payload"."pages_blocks_membership" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"intro" varchar,
  	"consent_text" varchar,
  	"consent_file_id" integer,
  	"consent_file_label" varchar,
  	"apply_url" varchar,
  	"apply_label" varchar,
  	"email" varchar,
  	"email_label" varchar,
  	"notes" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_membership_types_points" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"included" boolean DEFAULT true,
  	"_uuid" varchar
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_membership_types" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"other_name" varchar,
  	"featured" boolean,
  	"who" varchar,
  	"eligible" varchar,
  	"fee" varchar,
  	"fee_note" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_membership_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_membership" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"intro" varchar,
  	"consent_text" varchar,
  	"consent_file_id" integer,
  	"consent_file_label" varchar,
  	"apply_url" varchar,
  	"apply_label" varchar,
  	"email" varchar,
  	"email_label" varchar,
  	"notes" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  ALTER TABLE "payload"."pages_blocks_membership_types_points" ADD CONSTRAINT "pages_blocks_membership_types_points_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages_blocks_membership_types"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_membership_types" ADD CONSTRAINT "pages_blocks_membership_types_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages_blocks_membership"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_membership_steps" ADD CONSTRAINT "pages_blocks_membership_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages_blocks_membership"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_membership" ADD CONSTRAINT "pages_blocks_membership_consent_file_id_media_id_fk" FOREIGN KEY ("consent_file_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_membership" ADD CONSTRAINT "pages_blocks_membership_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_membership_types_points" ADD CONSTRAINT "_pages_v_blocks_membership_types_points_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v_blocks_membership_types"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_membership_types" ADD CONSTRAINT "_pages_v_blocks_membership_types_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v_blocks_membership"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_membership_steps" ADD CONSTRAINT "_pages_v_blocks_membership_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v_blocks_membership"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_membership" ADD CONSTRAINT "_pages_v_blocks_membership_consent_file_id_media_id_fk" FOREIGN KEY ("consent_file_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_membership" ADD CONSTRAINT "_pages_v_blocks_membership_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_blocks_membership_types_points_order_idx" ON "payload"."pages_blocks_membership_types_points" USING btree ("_order");
  CREATE INDEX "pages_blocks_membership_types_points_parent_id_idx" ON "payload"."pages_blocks_membership_types_points" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_membership_types_points_locale_idx" ON "payload"."pages_blocks_membership_types_points" USING btree ("_locale");
  CREATE INDEX "pages_blocks_membership_types_order_idx" ON "payload"."pages_blocks_membership_types" USING btree ("_order");
  CREATE INDEX "pages_blocks_membership_types_parent_id_idx" ON "payload"."pages_blocks_membership_types" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_membership_types_locale_idx" ON "payload"."pages_blocks_membership_types" USING btree ("_locale");
  CREATE INDEX "pages_blocks_membership_steps_order_idx" ON "payload"."pages_blocks_membership_steps" USING btree ("_order");
  CREATE INDEX "pages_blocks_membership_steps_parent_id_idx" ON "payload"."pages_blocks_membership_steps" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_membership_steps_locale_idx" ON "payload"."pages_blocks_membership_steps" USING btree ("_locale");
  CREATE INDEX "pages_blocks_membership_order_idx" ON "payload"."pages_blocks_membership" USING btree ("_order");
  CREATE INDEX "pages_blocks_membership_parent_id_idx" ON "payload"."pages_blocks_membership" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_membership_path_idx" ON "payload"."pages_blocks_membership" USING btree ("_path");
  CREATE INDEX "pages_blocks_membership_locale_idx" ON "payload"."pages_blocks_membership" USING btree ("_locale");
  CREATE INDEX "pages_blocks_membership_consent_consent_file_idx" ON "payload"."pages_blocks_membership" USING btree ("consent_file_id");
  CREATE INDEX "_pages_v_blocks_membership_types_points_order_idx" ON "payload"."_pages_v_blocks_membership_types_points" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_membership_types_points_parent_id_idx" ON "payload"."_pages_v_blocks_membership_types_points" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_membership_types_points_locale_idx" ON "payload"."_pages_v_blocks_membership_types_points" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_membership_types_order_idx" ON "payload"."_pages_v_blocks_membership_types" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_membership_types_parent_id_idx" ON "payload"."_pages_v_blocks_membership_types" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_membership_types_locale_idx" ON "payload"."_pages_v_blocks_membership_types" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_membership_steps_order_idx" ON "payload"."_pages_v_blocks_membership_steps" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_membership_steps_parent_id_idx" ON "payload"."_pages_v_blocks_membership_steps" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_membership_steps_locale_idx" ON "payload"."_pages_v_blocks_membership_steps" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_membership_order_idx" ON "payload"."_pages_v_blocks_membership" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_membership_parent_id_idx" ON "payload"."_pages_v_blocks_membership" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_membership_path_idx" ON "payload"."_pages_v_blocks_membership" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_membership_locale_idx" ON "payload"."_pages_v_blocks_membership" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_membership_consent_consent_file_idx" ON "payload"."_pages_v_blocks_membership" USING btree ("consent_file_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "payload"."pages_blocks_membership_types_points" CASCADE;
  DROP TABLE "payload"."pages_blocks_membership_types" CASCADE;
  DROP TABLE "payload"."pages_blocks_membership_steps" CASCADE;
  DROP TABLE "payload"."pages_blocks_membership" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_membership_types_points" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_membership_types" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_membership_steps" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_membership" CASCADE;`)
}
