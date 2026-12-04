import config from '@payload-config'
import { getPayload } from 'payload'

import { seedAbout } from '@/migration/aboutSection'

// Temporary: one-time trigger to rebuild the About section pages. Enabled only
// while SITE_SETUP_TOKEN holds a real value; remove after use.
export const dynamic = 'force-dynamic'

export async function GET(req: Request): Promise<Response> {
  const token = process.env.SITE_SETUP_TOKEN
  if (!token || token === 'unused-revoked' || new URL(req.url).searchParams.get('token') !== token) {
    return new Response('Forbidden', { status: 403 })
  }
  const payload = await getPayload({ config })
  return Response.json(await seedAbout(payload))
}
