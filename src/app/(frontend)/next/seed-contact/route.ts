import config from '@payload-config'
import { getPayload } from 'payload'

import { seedContact } from '@/migration/contactPage'

// Temporary: rebuilds the Contact Us page. Enabled only while SITE_SETUP_TOKEN holds a real value.
export const dynamic = 'force-dynamic'
export const maxDuration = 300

export async function GET(req: Request): Promise<Response> {
  const token = process.env.SITE_SETUP_TOKEN
  if (!token || token === 'unused-revoked' || new URL(req.url).searchParams.get('token') !== token) {
    return new Response('Forbidden', { status: 403 })
  }
  const payload = await getPayload({ config })
  return Response.json(await seedContact(payload))
}
