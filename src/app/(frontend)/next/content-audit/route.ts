import config from '@payload-config'
import { getPayload } from 'payload'

// Temporary: returns every page and post (all locales) so the content can be
// checked against the WordPress original. Enabled only while SITE_SETUP_TOKEN holds a real value.
export const dynamic = 'force-dynamic'
export const maxDuration = 300

export async function GET(req: Request): Promise<Response> {
  const url = new URL(req.url)
  const token = process.env.SITE_SETUP_TOKEN
  if (!token || token === 'unused-revoked' || url.searchParams.get('token') !== token) {
    return new Response('Forbidden', { status: 403 })
  }
  const payload = await getPayload({ config })
  const collection = url.searchParams.get('collection') === 'posts' ? 'posts' : 'pages'
  const page = Number(url.searchParams.get('page')) || 1
  const res = await payload.find({
    collection,
    locale: 'all',
    depth: 0,
    limit: Number(url.searchParams.get('limit')) || 100,
    page,
    draft: false,
    sort: 'id',
  })
  const globals =
    page === 1 && collection === 'pages'
      ? {
          header: await payload.findGlobal({ slug: 'header', locale: 'all', depth: 0 }),
          footer: await payload.findGlobal({ slug: 'footer', locale: 'all', depth: 0 }),
        }
      : undefined
  return Response.json({ totalPages: res.totalPages, docs: res.docs, globals })
}
