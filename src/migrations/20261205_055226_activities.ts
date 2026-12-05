import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "payload"."pages_blocks_activity_list_groups" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"category_id" integer
  );
  
  CREATE TABLE "payload"."pages_blocks_activity_list" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"intro" varchar,
  	"contact" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_activity_list_groups" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"category_id" integer,
  	"_uuid" varchar
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_activity_list" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"intro" varchar,
  	"contact" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  ALTER TABLE "payload"."posts_locales" ADD COLUMN "activity_schedule" varchar;
  ALTER TABLE "payload"."posts_locales" ADD COLUMN "activity_venue" varchar;
  ALTER TABLE "payload"."_posts_v_locales" ADD COLUMN "version_activity_schedule" varchar;
  ALTER TABLE "payload"."_posts_v_locales" ADD COLUMN "version_activity_venue" varchar;
  ALTER TABLE "payload"."pages_blocks_activity_list_groups" ADD CONSTRAINT "pages_blocks_activity_list_groups_category_id_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "payload"."categories"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_activity_list_groups" ADD CONSTRAINT "pages_blocks_activity_list_groups_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages_blocks_activity_list"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_activity_list" ADD CONSTRAINT "pages_blocks_activity_list_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_activity_list_groups" ADD CONSTRAINT "_pages_v_blocks_activity_list_groups_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v_blocks_activity_list"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_activity_list_groups" ADD CONSTRAINT "_pages_v_blocks_activity_list_groups_category_id_ca_38ef0436_fk" FOREIGN KEY ("category_id") REFERENCES "payload"."categories"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_activity_list" ADD CONSTRAINT "_pages_v_blocks_activity_list_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_blocks_activity_list_groups_order_idx" ON "payload"."pages_blocks_activity_list_groups" USING btree ("_order");
  CREATE INDEX "pages_blocks_activity_list_groups_parent_id_idx" ON "payload"."pages_blocks_activity_list_groups" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_activity_list_groups_locale_idx" ON "payload"."pages_blocks_activity_list_groups" USING btree ("_locale");
  CREATE INDEX "pages_blocks_activity_list_groups_category_idx" ON "payload"."pages_blocks_activity_list_groups" USING btree ("category_id");
  CREATE INDEX "pages_blocks_activity_list_order_idx" ON "payload"."pages_blocks_activity_list" USING btree ("_order");
  CREATE INDEX "pages_blocks_activity_list_parent_id_idx" ON "payload"."pages_blocks_activity_list" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_activity_list_path_idx" ON "payload"."pages_blocks_activity_list" USING btree ("_path");
  CREATE INDEX "pages_blocks_activity_list_locale_idx" ON "payload"."pages_blocks_activity_list" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_activity_list_groups_order_idx" ON "payload"."_pages_v_blocks_activity_list_groups" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_activity_list_groups_parent_id_idx" ON "payload"."_pages_v_blocks_activity_list_groups" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_activity_list_groups_locale_idx" ON "payload"."_pages_v_blocks_activity_list_groups" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_activity_list_groups_category_idx" ON "payload"."_pages_v_blocks_activity_list_groups" USING btree ("category_id");
  CREATE INDEX "_pages_v_blocks_activity_list_order_idx" ON "payload"."_pages_v_blocks_activity_list" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_activity_list_parent_id_idx" ON "payload"."_pages_v_blocks_activity_list" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_activity_list_path_idx" ON "payload"."_pages_v_blocks_activity_list" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_activity_list_locale_idx" ON "payload"."_pages_v_blocks_activity_list" USING btree ("_locale");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "payload"."pages_blocks_activity_list_groups" CASCADE;
  DROP TABLE "payload"."pages_blocks_activity_list" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_activity_list_groups" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_activity_list" CASCADE;
  ALTER TABLE "payload"."posts_locales" DROP COLUMN "activity_schedule";
  ALTER TABLE "payload"."posts_locales" DROP COLUMN "activity_venue";
  ALTER TABLE "payload"."_posts_v_locales" DROP COLUMN "version_activity_schedule";
  ALTER TABLE "payload"."_posts_v_locales" DROP COLUMN "version_activity_venue";`)
}
