import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "payload"."pages_blocks_people_groups_people" ADD COLUMN "schools" varchar;
  ALTER TABLE "payload"."pages_blocks_people_groups_people" ADD COLUMN "bio" varchar;
  ALTER TABLE "payload"."_pages_v_blocks_people_groups_people" ADD COLUMN "schools" varchar;
  ALTER TABLE "payload"."_pages_v_blocks_people_groups_people" ADD COLUMN "bio" varchar;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "payload"."pages_blocks_people_groups_people" DROP COLUMN "schools";
  ALTER TABLE "payload"."pages_blocks_people_groups_people" DROP COLUMN "bio";
  ALTER TABLE "payload"."_pages_v_blocks_people_groups_people" DROP COLUMN "schools";
  ALTER TABLE "payload"."_pages_v_blocks_people_groups_people" DROP COLUMN "bio";`)
}
