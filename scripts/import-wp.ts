/**
 * Import the WordPress export (content-export/*.json) into Payload.
 *
 *   pnpm import:wp --uploads "C:\\path\\to\\public_html\\wp-content\\uploads"
 *   pnpm import:wp --media-url https://www.hcalumni.sg/wp-content/uploads
 *   pnpm import:wp --skip-media --limit 20        (quick dry run without images)
 *   pnpm import:wp --only activities --uploads <folder>   (Activities page, schedules, banners)
 *
 * Safe to re-run: categories, media, posts and pages are matched on their
 * WordPress ids/paths and updated instead of duplicated.
 */
import 'dotenv/config'

import { getPayload } from 'payload'

import config from '../src/payload.config'
import { runImport, seedSite } from '../src/migration/wpImport'
import { seedAbout, sharpenCouncilPhotos } from '../src/migration/aboutSection'
import { seedActivities } from '../src/migration/activities'
import { seedContact } from '../src/migration/contactPage'
import { attachIssueCovers, importIssuePdfs, seedPublications } from '../src/migration/publications'

function arg(name: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`)
  if (i === -1) return undefined
  const next = process.argv[i + 1]
  return next && !next.startsWith('--') ? next : 'true'
}

async function main() {
  const options = {
    content: arg('content') || './content-export',
    uploads: arg('uploads'),
    mediaUrl: arg('media-url'),
    skipMedia: Boolean(arg('skip-media')),
    limit: arg('limit') ? Number(arg('limit')) : undefined,
    only: arg('only'),
    skipExisting: Boolean(arg('skip-existing')),
  }
  if (options.only !== 'site' && options.only !== 'about' && options.only !== 'activities' && options.only !== 'contact' && options.only !== 'publications' && !options.skipMedia && !options.uploads && !options.mediaUrl) {
    console.error('Pass --uploads <wp-content/uploads folder>, --media-url <https://.../wp-content/uploads> or --skip-media')
    process.exit(1)
  }
  const payload = await getPayload({ config })
  if (options.only === 'about') {
    if (options.uploads) payload.logger.info(JSON.stringify(await sharpenCouncilPhotos(payload, options.uploads)))
    payload.logger.info((await seedAbout(payload)).message)
    process.exit(0)
  }
  if (options.only === 'publications') {
    if (options.uploads) payload.logger.info(JSON.stringify(await importIssuePdfs(payload, { source: options.uploads })))
    payload.logger.info(JSON.stringify(await seedPublications(payload)))
    payload.logger.info(JSON.stringify(await attachIssueCovers(payload)))
    process.exit(0)
  }
  if (options.only === 'contact') {
    payload.logger.info(JSON.stringify(await seedContact(payload)))
    process.exit(0)
  }
  if (options.only === 'activities') {
    payload.logger.info(JSON.stringify(await seedActivities(payload, options.uploads || options.mediaUrl)))
    process.exit(0)
  }
  if (options.only === 'site') {
    payload.logger.info((await seedSite(payload, options.content)).message)
    process.exit(0)
  }
  const result = await runImport(payload, options)
  payload.logger.info(result.message)
  process.exit(0)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
