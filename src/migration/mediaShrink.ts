import { put } from '@vercel/blob'
import type { Payload } from 'payload'
import sharp from 'sharp'

/**
 * Shrinks oversized JPEG originals already in Blob the same way new uploads are
 * shrunk (2400px longest side, quality 80), overwriting the file at the same URL.
 * The resized copies Payload made are left alone. Works until `budgetMs` runs out,
 * so call it again until `remaining` is 0. Files that wouldn't get 20% smaller are
 * skipped and remembered in `skip` by the caller.
 */
export async function shrinkOriginals(
  payload: Payload,
  opts: { minBytes?: number; budgetMs?: number; skip?: number[] } = {},
) {
  const token = process.env.BLOB_READ_WRITE_TOKEN
  if (!token) throw new Error('BLOB_READ_WRITE_TOKEN is not set')
  const minBytes = opts.minBytes ?? 900 * 1024
  const deadline = Date.now() + (opts.budgetMs ?? 240_000)

  const docs = (
    await payload.find({
      collection: 'media',
      where: {
        and: [
          { mimeType: { equals: 'image/jpeg' } },
          { filesize: { greater_than: minBytes } },
          ...(opts.skip?.length ? [{ id: { not_in: opts.skip } }] : []),
        ],
      },
      limit: 2000,
      pagination: false,
      depth: 0,
      sort: 'id',
    })
  ).docs

  let before = 0
  let after = 0
  const done: number[] = []
  const skipped: number[] = []
  const failed: string[] = []
  for (const doc of docs) {
    if (Date.now() > deadline) break
    if (!doc.url || !doc.filename) continue
    try {
      const res = await fetch(doc.url, { cache: 'no-store' })
      if (!res.ok) throw new Error(`fetch ${res.status}`)
      const input = Buffer.from(await res.arrayBuffer())
      const { data, info } = await sharp(input)
        .rotate()
        .resize({ width: 2400, height: 2400, fit: 'inside', withoutEnlargement: true })
        .jpeg({ quality: 80, mozjpeg: true })
        .toBuffer({ resolveWithObject: true })
      if (data.length > input.length * 0.8) {
        skipped.push(doc.id)
        continue
      }
      // Check the new file decodes before replacing the original
      await sharp(data).metadata()
      await put(doc.filename, data, {
        access: 'public',
        token,
        addRandomSuffix: false,
        allowOverwrite: true,
        contentType: 'image/jpeg',
      })
      await payload.db.updateOne({
        collection: 'media',
        id: doc.id,
        data: { filesize: data.length, width: info.width, height: info.height },
        req: {} as never,
      })
      before += input.length
      after += data.length
      done.push(doc.id)
    } catch (err) {
      failed.push(`${doc.id} ${doc.filename}: ${(err as Error).message}`)
    }
  }
  return {
    candidates: docs.length,
    shrunk: done.length,
    skipped,
    remaining: docs.length - done.length - skipped.length - failed.length,
    savedMB: Math.round((before - after) / 1048576),
    failed,
  }
}
