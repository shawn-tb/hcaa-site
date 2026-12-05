import type { Payload, Where } from 'payload'

import type { Locale } from '@/i18n/config'

/**
 * Posts that count as news in the visitor's language. Regular activities
 * (Badminton, Choir, ...) are posts too, but belong on the Activities page,
 * not in news lists.
 */
export async function newsWhere(payload: Payload, locale: Locale): Promise<Where> {
  const activities = await payload.find({
    collection: 'posts',
    where: { 'categories.slug': { equals: 'activities' } },
    limit: 200,
    depth: 0,
    pagination: false,
    select: {},
  })
  const ids = activities.docs.map((d) => d.id)
  return {
    and: [{ languages: { contains: locale } }, ...(ids.length ? [{ id: { not_in: ids } }] : [])],
  }
}
