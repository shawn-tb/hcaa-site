import path from 'path'
import config from '@payload-config'
import { getPayload } from 'payload'

import { runImport, seedSite } from '@/migration/wpImport'

// Long-running batch job: each call works for up to ~11 minutes, then stops
// cleanly. Call again until the response says done: true. Already-imported
// media, posts, pages and redirects are skipped, so repeated calls are safe.
export const maxDuration = 800
export const dynamic = 'force-dynamic'

export async function POST(req: Request): Promise<Response> {
  const secret = process.env.CRON_SECRET
  if (!secret || req.headers.get('authorization') !== `Bearer ${secret}`) {
    return new Response('Forbidden', { status: 403 })
  }

  const url = new URL(req.url)
  const payload = await getPayload({ config })
  if (url.searchParams.get('only') === 'site') {
    return Response.json(await seedSite(payload, path.join(process.cwd(), 'content-export')))
  }
  const result = await runImport(payload, {
    content: path.join(process.cwd(), 'content-export'),
    mediaUrl: url.searchParams.get('mediaUrl') || 'https://www.hcalumni.sg/wp-content/uploads',
    skipMedia: url.searchParams.get('skipMedia') === '1',
    only: url.searchParams.get('only') || undefined,
    skipExisting: url.searchParams.get('update') !== '1',
    deadline: Date.now() + 660_000,
  })
  return Response.json(result)
}

// One-time trigger for the header, footer and home page setup (seedSite).
// Enabled only while SITE_SETUP_TOKEN is set in the Vercel project.
export async function GET(req: Request): Promise<Response> {
  const token = process.env.SITE_SETUP_TOKEN
  const url = new URL(req.url)
  if (!token || url.searchParams.get('token') !== token || url.searchParams.get('only') !== 'site') {
    return new Response('Forbidden', { status: 403 })
  }
  const payload = await getPayload({ config })
  return Response.json(await seedSite(payload, path.join(process.cwd(), 'content-export')))
}
