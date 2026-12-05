import config from '@payload-config'
import { getPayload } from 'payload'

import { seedAbout, sharpenCouncilPhotos } from '@/migration/aboutSection'

// Temporary: one-time trigger to sharpen council portraits and rebuild the
// About section pages. Enabled only while SITE_SETUP_TOKEN holds a real value.
export const dynamic = 'force-dynamic'
export const maxDuration = 300

export async function GET(req: Request): Promise<Response> {
  const token = process.env.SITE_SETUP_TOKEN
  if (!token || token === 'unused-revoked' || new URL(req.url).searchParams.get('token') !== token) {
    return new Response('Forbidden', { status: 403 })
  }
  const payload = await getPayload({ config })
  const photos = await sharpenCouncilPhotos(payload)
  const pages = await seedAbout(payload)
  return Response.json({ photos, pages })
}
