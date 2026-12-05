import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "payload"."pages_blocks_album_index" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"intro" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_album_index" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"intro" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  ALTER TABLE "payload"."posts_locales" ADD COLUMN "album_credit" varchar;
  ALTER TABLE "payload"."posts_rels" ADD COLUMN "media_id" integer;
  ALTER TABLE "payload"."_posts_v_locales" ADD COLUMN "version_album_credit" varchar;
  ALTER TABLE "payload"."_posts_v_rels" ADD COLUMN "media_id" integer;
  ALTER TABLE "payload"."pages_blocks_album_index" ADD CONSTRAINT "pages_blocks_album_index_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_album_index" ADD CONSTRAINT "_pages_v_blocks_album_index_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_blocks_album_index_order_idx" ON "payload"."pages_blocks_album_index" USING btree ("_order");
  CREATE INDEX "pages_blocks_album_index_parent_id_idx" ON "payload"."pages_blocks_album_index" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_album_index_path_idx" ON "payload"."pages_blocks_album_index" USING btree ("_path");
  CREATE INDEX "pages_blocks_album_index_locale_idx" ON "payload"."pages_blocks_album_index" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_album_index_order_idx" ON "payload"."_pages_v_blocks_album_index" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_album_index_parent_id_idx" ON "payload"."_pages_v_blocks_album_index" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_album_index_path_idx" ON "payload"."_pages_v_blocks_album_index" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_album_index_locale_idx" ON "payload"."_pages_v_blocks_album_index" USING btree ("_locale");
  ALTER TABLE "payload"."posts_rels" ADD CONSTRAINT "posts_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "payload"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_posts_v_rels" ADD CONSTRAINT "_posts_v_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "payload"."media"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "posts_rels_media_id_idx" ON "payload"."posts_rels" USING btree ("media_id");
  CREATE INDEX "_posts_v_rels_media_id_idx" ON "payload"."_posts_v_rels" USING btree ("media_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "payload"."pages_blocks_album_index" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "payload"."_pages_v_blocks_album_index" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "payload"."pages_blocks_album_index" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_album_index" CASCADE;
  ALTER TABLE "payload"."posts_rels" DROP CONSTRAINT "posts_rels_media_fk";
  
  ALTER TABLE "payload"."_posts_v_rels" DROP CONSTRAINT "_posts_v_rels_media_fk";
  
  DROP INDEX "payload"."posts_rels_media_id_idx";
  DROP INDEX "payload"."_posts_v_rels_media_id_idx";
  ALTER TABLE "payload"."posts_locales" DROP COLUMN "album_credit";
  ALTER TABLE "payload"."posts_rels" DROP COLUMN "media_id";
  ALTER TABLE "payload"."_posts_v_locales" DROP COLUMN "version_album_credit";
  ALTER TABLE "payload"."_posts_v_rels" DROP COLUMN "media_id";`)
}
