import config from '@payload-config'
import { getPayload } from 'payload'

import { moveActivities } from '@/migration/moveActivities'

// Temporary: moves the activities from Posts into the Activities collection.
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
  return Response.json(await moveActivities(payload, { deletePosts: url.searchParams.get('delete') === '1' }))
}
