import config from '@payload-config'
import { BlobNotFoundError, head } from '@vercel/blob'
import path from 'path'
import { getPayload } from 'payload'

/**
 * Temporary repair: checks every media record against the Vercel Blob store and
 * re-uploads any missing file from the live WordPress site. Gated by
 * SITE_SETUP_TOKEN; remove this route once the store is complete.
 *
 *   GET /next/repair-media?token=...&from=0
 * Call again with the returned nextFrom until done is true.
 */
export const maxDuration = 800
export const dynamic = 'force-dynamic'

const MIME: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.pdf': 'application/pdf',
}

export async function GET(req: Request): Promise<Response> {
  const token = process.env.SITE_SETUP_TOKEN
  const url = new URL(req.url)
  if (!token || token === 'unused-revoked' || url.searchParams.get('token') !== token) {
    return new Response('Forbidden', { status: 403 })
  }
  const blobToken = process.env.BLOB_READ_WRITE_TOKEN
  const source = url.searchParams.get('mediaUrl') || 'https://www.hcalumni.sg/wp-content/uploads'
  const from = Number(url.searchParams.get('from') || 0)
  const to = Number(url.searchParams.get('to') || Number.MAX_SAFE_INTEGER)
  const checkOnly = url.searchParams.get('check') === '1'
  const deadline = Date.now() + Number(url.searchParams.get('seconds') || 240) * 1000

  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'media',
    where: { and: [{ id: { greater_than: from } }, { id: { less_than_equal: to } }] },
    sort: 'id',
    limit: 0,
    pagination: false,
    depth: 0,
    select: { url: true, filename: true, wpFile: true, mimeType: true },
  })

  let checked = 0
  let present = 0
  let repaired = 0
  const failed: string[] = []
  let nextFrom = from

  const exists = async (u: string) => {
    try {
      await head(u, { token: blobToken })
      return true
    } catch (err) {
      if (err instanceof BlobNotFoundError) return false
      throw err
    }
  }

  const work = async (doc: (typeof docs)[number]) => {
    if (doc.url && (await exists(doc.url))) {
      present++
      return
    }
    if (checkOnly) {
      failed.push(`${doc.id} missing`)
      return
    }
    const file = doc.wpFile as string | undefined
    if (!file) {
      failed.push(`${doc.id} no wpFile`)
      return
    }
    const res = await fetch(`${source}/${file.split('/').map(encodeURIComponent).join('/')}`)
    if (!res.ok) {
      failed.push(`${doc.id} ${file} source ${res.status}`)
      return
    }
    const data = Buffer.from(await res.arrayBuffer())
    await payload.update({
      collection: 'media',
      id: doc.id,
      data: {},
      file: {
        data,
        mimetype: doc.mimeType || MIME[path.extname(file).toLowerCase()] || 'application/octet-stream',
        name: doc.filename || path.basename(file),
        size: data.length,
      },
      overwriteExistingFiles: true,
      context: { disableRevalidate: true },
    })
    repaired++
  }

  // A few at a time keeps the source site and the database pool comfortable
  const BATCH = Math.min(Number(url.searchParams.get('batch') || 3), 8)
  for (let i = 0; i < docs.length; i += BATCH) {
    if (Date.now() > deadline) break
    const batch = docs.slice(i, i + BATCH)
    await Promise.all(
      batch.map((d) =>
        work(d).catch((err) => {
          failed.push(`${d.id} ${(err as Error).message.slice(0, 120)}`)
        }),
      ),
    )
    checked += batch.length
    nextFrom = Number(batch[batch.length - 1].id)
  }

  const done = checked >= docs.length
  return Response.json({ done, checked, present, repaired, failed: failed.slice(0, 50), failedCount: failed.length, nextFrom, remaining: docs.length - checked })
}
