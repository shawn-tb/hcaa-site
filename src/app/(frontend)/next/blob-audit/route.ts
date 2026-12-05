import config from '@payload-config'
import { list } from '@vercel/blob'
import { getPayload } from 'payload'

import { restoreIssueCovers } from '@/migration/publications'

// Temporary: lists what Blob holds for a filename prefix and compares it with media records.
// Enabled only while SITE_SETUP_TOKEN holds a real value.
export const dynamic = 'force-dynamic'
export const maxDuration = 300

export async function GET(req: Request): Promise<Response> {
  const url = new URL(req.url)
  const token = process.env.SITE_SETUP_TOKEN
  if (!token || token === 'unused-revoked' || url.searchParams.get('token') !== token) {
    return new Response('Forbidden', { status: 403 })
  }
  if (url.searchParams.get('repair') === 'covers') {
    const payload = await getPayload({ config })
    return Response.json(await restoreIssueCovers(payload))
  }
  const prefix = url.searchParams.get('prefix') || ''
  const blobs: { pathname: string; size: number; uploadedAt: Date }[] = []
  let cursor: string | undefined
  do {
    const page = await list({ prefix, cursor, limit: 1000, token: process.env.BLOB_READ_WRITE_TOKEN })
    blobs.push(...page.blobs.map((b) => ({ pathname: b.pathname, size: b.size, uploadedAt: b.uploadedAt })))
    cursor = page.hasMore ? page.cursor : undefined
  } while (cursor)

  const payload = await getPayload({ config })
  const media = await payload.find({
    collection: 'media',
    where: prefix ? { filename: { like: prefix } } : {},
    limit: 5000,
    pagination: false,
    depth: 0,
  })
  const have = new Set(blobs.map((b) => b.pathname))
  const expected = media.docs.flatMap((m) => [
    m.filename,
    ...Object.values(m.sizes || {}).map((s) => (s as { filename?: string })?.filename),
  ]).filter(Boolean) as string[]
  const missing = expected.filter((f) => !have.has(f))
  return Response.json({
    prefix,
    blobCount: blobs.length,
    mediaRecords: media.docs.length,
    expectedFiles: expected.length,
    missingCount: missing.length,
    missing: missing.slice(0, 200),
    sampleBlobs: blobs.slice(0, 40),
  })
}
