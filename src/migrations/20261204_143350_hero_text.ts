import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "payload"."pages_blocks_hero_banner" ADD COLUMN "heading" varchar;
  ALTER TABLE "payload"."pages_blocks_hero_banner" ADD COLUMN "tagline" varchar;
  ALTER TABLE "payload"."pages_blocks_hero_banner" ADD COLUMN "side_text" varchar;
  ALTER TABLE "payload"."_pages_v_blocks_hero_banner" ADD COLUMN "heading" varchar;
  ALTER TABLE "payload"."_pages_v_blocks_hero_banner" ADD COLUMN "tagline" varchar;
  ALTER TABLE "payload"."_pages_v_blocks_hero_banner" ADD COLUMN "side_text" varchar;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "payload"."pages_blocks_hero_banner" DROP COLUMN "heading";
  ALTER TABLE "payload"."pages_blocks_hero_banner" DROP COLUMN "tagline";
  ALTER TABLE "payload"."pages_blocks_hero_banner" DROP COLUMN "side_text";
  ALTER TABLE "payload"."_pages_v_blocks_hero_banner" DROP COLUMN "heading";
  ALTER TABLE "payload"."_pages_v_blocks_hero_banner" DROP COLUMN "tagline";
  ALTER TABLE "payload"."_pages_v_blocks_hero_banner" DROP COLUMN "side_text";`)
}
