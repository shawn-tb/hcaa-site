import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "payload"."posts" ADD COLUMN "issue_cover_id" integer;
  ALTER TABLE "payload"."_posts_v" ADD COLUMN "version_issue_cover_id" integer;
  ALTER TABLE "payload"."posts" ADD CONSTRAINT "posts_issue_cover_id_media_id_fk" FOREIGN KEY ("issue_cover_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_posts_v" ADD CONSTRAINT "_posts_v_version_issue_cover_id_media_id_fk" FOREIGN KEY ("version_issue_cover_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "posts_issue_issue_cover_idx" ON "payload"."posts" USING btree ("issue_cover_id");
  CREATE INDEX "_posts_v_version_issue_version_issue_cover_idx" ON "payload"."_posts_v" USING btree ("version_issue_cover_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "payload"."posts" DROP CONSTRAINT "posts_issue_cover_id_media_id_fk";
  
  ALTER TABLE "payload"."_posts_v" DROP CONSTRAINT "_posts_v_version_issue_cover_id_media_id_fk";
  
  DROP INDEX "payload"."posts_issue_issue_cover_idx";
  DROP INDEX "payload"."_posts_v_version_issue_version_issue_cover_idx";
  ALTER TABLE "payload"."posts" DROP COLUMN "issue_cover_id";
  ALTER TABLE "payload"."_posts_v" DROP COLUMN "version_issue_cover_id";`)
}
