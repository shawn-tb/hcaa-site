import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "payload"."activities_locales" ADD COLUMN "contact_email" varchar;
  ALTER TABLE "payload"."_activities_v_locales" ADD COLUMN "version_contact_email" varchar;
  ALTER TABLE "payload"."activities" DROP COLUMN "contact_email";
  ALTER TABLE "payload"."_activities_v" DROP COLUMN "version_contact_email";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "payload"."activities" ADD COLUMN "contact_email" varchar;
  ALTER TABLE "payload"."_activities_v" ADD COLUMN "version_contact_email" varchar;
  ALTER TABLE "payload"."activities_locales" DROP COLUMN "contact_email";
  ALTER TABLE "payload"."_activities_v_locales" DROP COLUMN "version_contact_email";`)
}
