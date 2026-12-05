import { list, put } from '@vercel/blob'
import type { Payload } from 'payload'
import sharp from 'sharp'

import type { Media } from '@/payload-types'

/**
 * Finds media records whose files are missing from Vercel Blob and writes them
 * back directly: the original from `readOriginal`, and each resized copy
 * regenerated from it at the size Payload recorded.
 */
export async function restoreMediaFiles(
  payload: Payload,
  opts: { prefix: string; readOriginal: (doc: Media) => Promise<Buffer | null> },
) {
  const token = process.env.BLOB_READ_WRITE_TOKEN
  if (!token) throw new Error('BLOB_READ_WRITE_TOKEN is not set')

  const stored = new Set<string>()
  let cursor: string | undefined
  do {
    const page = await list({ prefix: opts.prefix, cursor, limit: 1000, token })
    page.blobs.forEach((b) => stored.add(b.pathname))
    cursor = page.hasMore ? page.cursor : undefined
  } while (cursor)

  const docs = (
    await payload.find({
      collection: 'media',
      where: { filename: { like: opts.prefix } },
      limit: 5000,
      pagination: false,
      depth: 0,
    })
  ).docs

  const restored: string[] = []
  const failed: string[] = []
  let checked = 0
  for (const doc of docs) {
    if (!doc.filename?.startsWith(opts.prefix)) continue
    const sizes = Object.values(doc.sizes || {}).filter(
      (s): s is { filename: string; width: number; height: number; mimeType?: string } =>
        Boolean(s && typeof s === 'object' && 'filename' in s && s.filename && s.width && s.height),
    )
    const wanted = [doc.filename, ...sizes.map((s) => s.filename)]
    checked += wanted.length
    const absent = wanted.filter((f) => !stored.has(f))
    if (!absent.length) continue
    try {
      const original = await opts.readOriginal(doc)
      if (!original) throw new Error('original not available')
      const contentType = doc.mimeType || 'image/jpeg'
      for (const name of absent) {
        const size = sizes.find((s) => s.filename === name)
        const data = size
          ? await sharp(original).resize(size.width, size.height, { fit: 'cover', position: 'top' }).jpeg({ quality: 84, mozjpeg: true }).toBuffer()
          : original
        await put(name, data, { access: 'public', token, addRandomSuffix: false, allowOverwrite: true, contentType: size?.mimeType || contentType })
        restored.push(name)
      }
    } catch (err) {
      failed.push(`${doc.filename}: ${(err as Error).message}`)
    }
  }
  return { records: docs.length, checked, restored: restored.length, failed }
}
