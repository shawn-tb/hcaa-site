import config from '@payload-config'
import { getPayload } from 'payload'

import { attachIssueCovers, importIssuePdfs, seedPublications } from '@/migration/publications'

// Temporary: rebuilds the Publications section. Enabled only while SITE_SETUP_TOKEN holds a real value.
// ?step=pdfs&from=46&to=55 | ?step=seed | ?step=covers&from=1&to=40
export const dynamic = 'force-dynamic'
export const maxDuration = 300

export async function GET(req: Request): Promise<Response> {
  const url = new URL(req.url)
  const token = process.env.SITE_SETUP_TOKEN
  if (!token || token === 'unused-revoked' || url.searchParams.get('token') !== token) {
    return new Response('Forbidden', { status: 403 })
  }
  const payload = await getPayload({ config })
  const from = Number(url.searchParams.get('from')) || undefined
  const to = Number(url.searchParams.get('to')) || undefined
  const step = url.searchParams.get('step')
  if (step === 'pdfs') return Response.json(await importIssuePdfs(payload, { from, to }))
  if (step === 'covers') return Response.json(await attachIssueCovers(payload, { from, to }))
  if (step === 'seed') return Response.json(await seedPublications(payload))
  return new Response('step must be pdfs, seed or covers', { status: 400 })
}
