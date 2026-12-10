import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "payload"."posts_locales" DROP COLUMN "activity_schedule";
  ALTER TABLE "payload"."posts_locales" DROP COLUMN "activity_venue";
  ALTER TABLE "payload"."_posts_v_locales" DROP COLUMN "version_activity_schedule";
  ALTER TABLE "payload"."_posts_v_locales" DROP COLUMN "version_activity_venue";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "payload"."posts_locales" ADD COLUMN "activity_schedule" varchar;
  ALTER TABLE "payload"."posts_locales" ADD COLUMN "activity_venue" varchar;
  ALTER TABLE "payload"."_posts_v_locales" ADD COLUMN "version_activity_schedule" varchar;
  ALTER TABLE "payload"."_posts_v_locales" ADD COLUMN "version_activity_venue" varchar;`)
}
