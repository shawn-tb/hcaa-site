import config from '@payload-config'
import { getPayload } from 'payload'

import { seedAlbums } from '@/migration/albums'
import { shrinkOriginals } from '@/migration/mediaShrink'

// Temporary: turns the WordPress photo posts into albums (?step=albums) and
// shrinks oversized JPEG originals in Blob (?step=shrink).
// Enabled only while SITE_SETUP_TOKEN holds a real value.
export const dynamic = 'force-dynamic'
export const maxDuration = 300

export async function GET(req: Request): Promise<Response> {
  const url = new URL(req.url)
  const token = process.env.SITE_SETUP_TOKEN
  if (!token || token === 'unused-revoked' || url.searchParams.get('token') !== token) {
    return new Response('Forbidden', { status: 403 })
  }
  const payload = await getPayload({ config })
  const step = url.searchParams.get('step')
  if (step === 'albums') return Response.json(await seedAlbums(payload))
  if (step === 'shrink') {
    const skip = (url.searchParams.get('skip') || '').split(',').map(Number).filter(Boolean)
    const budgetMs = Number(url.searchParams.get('budget')) || 270_000
    const result = await shrinkOriginals(payload, { skip, budgetMs })
    payload.logger.info({ msg: 'shrink result', ...result, skipped: result.skipped.join(',') })
    return Response.json(result)
  }
  return new Response('Unknown step', { status: 400 })
}
