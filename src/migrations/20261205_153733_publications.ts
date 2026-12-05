import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "payload"."pages_blocks_issue_archive_related" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"text" varchar,
  	"image_id" integer,
  	"page_id" integer
  );
  
  CREATE TABLE "payload"."pages_blocks_issue_archive" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"intro" varchar,
  	"story_id" integer,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."pages_blocks_book_feature" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"cover_id" integer,
  	"body" varchar,
  	"pdf_id" integer,
  	"button_label" varchar,
  	"signoff" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_issue_archive_related" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"text" varchar,
  	"image_id" integer,
  	"page_id" integer,
  	"_uuid" varchar
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_issue_archive" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"intro" varchar,
  	"story_id" integer,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_book_feature" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"cover_id" integer,
  	"body" varchar,
  	"pdf_id" integer,
  	"button_label" varchar,
  	"signoff" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  ALTER TABLE "payload"."pages_rels" ADD COLUMN "media_id" integer;
  ALTER TABLE "payload"."_pages_v_rels" ADD COLUMN "media_id" integer;
  ALTER TABLE "payload"."posts" ADD COLUMN "issue_number" numeric;
  ALTER TABLE "payload"."posts" ADD COLUMN "issue_pdf_id" integer;
  ALTER TABLE "payload"."_posts_v" ADD COLUMN "version_issue_number" numeric;
  ALTER TABLE "payload"."_posts_v" ADD COLUMN "version_issue_pdf_id" integer;
  ALTER TABLE "payload"."pages_blocks_issue_archive_related" ADD CONSTRAINT "pages_blocks_issue_archive_related_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_issue_archive_related" ADD CONSTRAINT "pages_blocks_issue_archive_related_page_id_pages_id_fk" FOREIGN KEY ("page_id") REFERENCES "payload"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_issue_archive_related" ADD CONSTRAINT "pages_blocks_issue_archive_related_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages_blocks_issue_archive"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_issue_archive" ADD CONSTRAINT "pages_blocks_issue_archive_story_id_posts_id_fk" FOREIGN KEY ("story_id") REFERENCES "payload"."posts"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_issue_archive" ADD CONSTRAINT "pages_blocks_issue_archive_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_book_feature" ADD CONSTRAINT "pages_blocks_book_feature_cover_id_media_id_fk" FOREIGN KEY ("cover_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_book_feature" ADD CONSTRAINT "pages_blocks_book_feature_pdf_id_media_id_fk" FOREIGN KEY ("pdf_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_book_feature" ADD CONSTRAINT "pages_blocks_book_feature_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_issue_archive_related" ADD CONSTRAINT "_pages_v_blocks_issue_archive_related_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_issue_archive_related" ADD CONSTRAINT "_pages_v_blocks_issue_archive_related_page_id_pages_id_fk" FOREIGN KEY ("page_id") REFERENCES "payload"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_issue_archive_related" ADD CONSTRAINT "_pages_v_blocks_issue_archive_related_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v_blocks_issue_archive"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_issue_archive" ADD CONSTRAINT "_pages_v_blocks_issue_archive_story_id_posts_id_fk" FOREIGN KEY ("story_id") REFERENCES "payload"."posts"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_issue_archive" ADD CONSTRAINT "_pages_v_blocks_issue_archive_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_book_feature" ADD CONSTRAINT "_pages_v_blocks_book_feature_cover_id_media_id_fk" FOREIGN KEY ("cover_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_book_feature" ADD CONSTRAINT "_pages_v_blocks_book_feature_pdf_id_media_id_fk" FOREIGN KEY ("pdf_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_book_feature" ADD CONSTRAINT "_pages_v_blocks_book_feature_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_blocks_issue_archive_related_order_idx" ON "payload"."pages_blocks_issue_archive_related" USING btree ("_order");
  CREATE INDEX "pages_blocks_issue_archive_related_parent_id_idx" ON "payload"."pages_blocks_issue_archive_related" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_issue_archive_related_locale_idx" ON "payload"."pages_blocks_issue_archive_related" USING btree ("_locale");
  CREATE INDEX "pages_blocks_issue_archive_related_image_idx" ON "payload"."pages_blocks_issue_archive_related" USING btree ("image_id");
  CREATE INDEX "pages_blocks_issue_archive_related_page_idx" ON "payload"."pages_blocks_issue_archive_related" USING btree ("page_id");
  CREATE INDEX "pages_blocks_issue_archive_order_idx" ON "payload"."pages_blocks_issue_archive" USING btree ("_order");
  CREATE INDEX "pages_blocks_issue_archive_parent_id_idx" ON "payload"."pages_blocks_issue_archive" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_issue_archive_path_idx" ON "payload"."pages_blocks_issue_archive" USING btree ("_path");
  CREATE INDEX "pages_blocks_issue_archive_locale_idx" ON "payload"."pages_blocks_issue_archive" USING btree ("_locale");
  CREATE INDEX "pages_blocks_issue_archive_story_idx" ON "payload"."pages_blocks_issue_archive" USING btree ("story_id");
  CREATE INDEX "pages_blocks_book_feature_order_idx" ON "payload"."pages_blocks_book_feature" USING btree ("_order");
  CREATE INDEX "pages_blocks_book_feature_parent_id_idx" ON "payload"."pages_blocks_book_feature" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_book_feature_path_idx" ON "payload"."pages_blocks_book_feature" USING btree ("_path");
  CREATE INDEX "pages_blocks_book_feature_locale_idx" ON "payload"."pages_blocks_book_feature" USING btree ("_locale");
  CREATE INDEX "pages_blocks_book_feature_cover_idx" ON "payload"."pages_blocks_book_feature" USING btree ("cover_id");
  CREATE INDEX "pages_blocks_book_feature_pdf_idx" ON "payload"."pages_blocks_book_feature" USING btree ("pdf_id");
  CREATE INDEX "_pages_v_blocks_issue_archive_related_order_idx" ON "payload"."_pages_v_blocks_issue_archive_related" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_issue_archive_related_parent_id_idx" ON "payload"."_pages_v_blocks_issue_archive_related" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_issue_archive_related_locale_idx" ON "payload"."_pages_v_blocks_issue_archive_related" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_issue_archive_related_image_idx" ON "payload"."_pages_v_blocks_issue_archive_related" USING btree ("image_id");
  CREATE INDEX "_pages_v_blocks_issue_archive_related_page_idx" ON "payload"."_pages_v_blocks_issue_archive_related" USING btree ("page_id");
  CREATE INDEX "_pages_v_blocks_issue_archive_order_idx" ON "payload"."_pages_v_blocks_issue_archive" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_issue_archive_parent_id_idx" ON "payload"."_pages_v_blocks_issue_archive" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_issue_archive_path_idx" ON "payload"."_pages_v_blocks_issue_archive" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_issue_archive_locale_idx" ON "payload"."_pages_v_blocks_issue_archive" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_issue_archive_story_idx" ON "payload"."_pages_v_blocks_issue_archive" USING btree ("story_id");
  CREATE INDEX "_pages_v_blocks_book_feature_order_idx" ON "payload"."_pages_v_blocks_book_feature" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_book_feature_parent_id_idx" ON "payload"."_pages_v_blocks_book_feature" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_book_feature_path_idx" ON "payload"."_pages_v_blocks_book_feature" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_book_feature_locale_idx" ON "payload"."_pages_v_blocks_book_feature" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_book_feature_cover_idx" ON "payload"."_pages_v_blocks_book_feature" USING btree ("cover_id");
  CREATE INDEX "_pages_v_blocks_book_feature_pdf_idx" ON "payload"."_pages_v_blocks_book_feature" USING btree ("pdf_id");
  ALTER TABLE "payload"."pages_rels" ADD CONSTRAINT "pages_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "payload"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_rels" ADD CONSTRAINT "_pages_v_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "payload"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."posts" ADD CONSTRAINT "posts_issue_pdf_id_media_id_fk" FOREIGN KEY ("issue_pdf_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_posts_v" ADD CONSTRAINT "_posts_v_version_issue_pdf_id_media_id_fk" FOREIGN KEY ("version_issue_pdf_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "pages_rels_media_id_idx" ON "payload"."pages_rels" USING btree ("media_id","locale");
  CREATE INDEX "_pages_v_rels_media_id_idx" ON "payload"."_pages_v_rels" USING btree ("media_id","locale");
  CREATE INDEX "posts_issue_issue_pdf_idx" ON "payload"."posts" USING btree ("issue_pdf_id");
  CREATE INDEX "_posts_v_version_issue_version_issue_pdf_idx" ON "payload"."_posts_v" USING btree ("version_issue_pdf_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "payload"."pages_blocks_issue_archive_related" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "payload"."pages_blocks_issue_archive" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "payload"."pages_blocks_book_feature" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "payload"."_pages_v_blocks_issue_archive_related" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "payload"."_pages_v_blocks_issue_archive" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "payload"."_pages_v_blocks_book_feature" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "payload"."pages_blocks_issue_archive_related" CASCADE;
  DROP TABLE "payload"."pages_blocks_issue_archive" CASCADE;
  DROP TABLE "payload"."pages_blocks_book_feature" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_issue_archive_related" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_issue_archive" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_book_feature" CASCADE;
  ALTER TABLE "payload"."pages_rels" DROP CONSTRAINT "pages_rels_media_fk";
  
  ALTER TABLE "payload"."_pages_v_rels" DROP CONSTRAINT "_pages_v_rels_media_fk";
  
  ALTER TABLE "payload"."posts" DROP CONSTRAINT "posts_issue_pdf_id_media_id_fk";
  
  ALTER TABLE "payload"."_posts_v" DROP CONSTRAINT "_posts_v_version_issue_pdf_id_media_id_fk";
  
  DROP INDEX "payload"."pages_rels_media_id_idx";
  DROP INDEX "payload"."_pages_v_rels_media_id_idx";
  DROP INDEX "payload"."posts_issue_issue_pdf_idx";
  DROP INDEX "payload"."_posts_v_version_issue_version_issue_pdf_idx";
  ALTER TABLE "payload"."pages_rels" DROP COLUMN "media_id";
  ALTER TABLE "payload"."_pages_v_rels" DROP COLUMN "media_id";
  ALTER TABLE "payload"."posts" DROP COLUMN "issue_number";
  ALTER TABLE "payload"."posts" DROP COLUMN "issue_pdf_id";
  ALTER TABLE "payload"."_posts_v" DROP COLUMN "version_issue_number";
  ALTER TABLE "payload"."_posts_v" DROP COLUMN "version_issue_pdf_id";`)
}
