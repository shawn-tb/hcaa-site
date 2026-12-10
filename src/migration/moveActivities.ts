import type { Payload } from 'payload'

import type { Activity, Post } from '@/payload-types'

/**
 * Copies the regular activities out of Posts into the Activities collection,
 * keeping their addresses (slugs) in both languages, then deletes the old posts
 * and the categories that only existed to tag them. Safe to re-run.
 */
const ctx = () => ({ disableRevalidate: true })
const DEFAULT_EMAIL = 'admin@hcalumni.sg'
const emailIn = (content: unknown) => JSON.stringify(content || '').match(/[\w.+-]+@[\w-]+\.[\w.-]+/)?.[0]

export async function moveActivities(payload: Payload, opts: { deletePosts?: boolean } = {}) {
  const report: string[] = []
  const cat = async (slug: string) =>
    (await payload.find({ collection: 'categories', where: { slug: { equals: slug } }, limit: 1, depth: 0 })).docs[0]
  const [activitiesCat, sportsCat, artsCat] = await Promise.all([cat('activities'), cat('sports'), cat('arts')])
  if (!activitiesCat) return ['No activities category: already moved']

  const posts = (
    await payload.find({
      collection: 'posts',
      where: { categories: { contains: activitiesCat.id } },
      limit: 200,
      pagination: false,
      depth: 0,
      draft: false,
    })
  ).docs

  const moved: number[] = []
  for (const p of posts) {
    const read = (locale: 'en' | 'zh') =>
      payload.findByID({ collection: 'posts', id: p.id, locale, fallbackLocale: false, depth: 0 }) as Promise<Post>
    const [en, zh] = await Promise.all([read('en'), read('zh')])
    const cats = (p.categories || []).map((c) => (typeof c === 'object' ? c.id : c))
    const type: Activity['type'] = artsCat && cats.includes(artsCat.id) ? 'arts' : 'sports'
    const languages = (p.languages || ['en', 'zh']) as Activity['languages']
    const first = en.title ? 'en' : 'zh'
    const base = first === 'en' ? en : zh

    // Already copied? Match on the WordPress ID, or the slug for activities added since
    const existing = (
      await payload.find({
        collection: 'activities',
        where: p.wpId ? { wpId: { equals: p.wpId } } : { slug: { equals: base.slug } },
        locale: first,
        limit: 1,
        depth: 0,
        draft: true,
      })
    ).docs[0]

    const fields = (doc: Post) => {
      const email = emailIn(doc.content)
      return {
        title: doc.title,
        slug: doc.slug,
        schedule: doc.activity?.schedule ?? null,
        venue: doc.activity?.venue ?? null,
        contactEmail: email && email !== DEFAULT_EMAIL ? email : null,
        content: doc.content ?? null,
        meta: doc.meta ?? undefined,
      }
    }

    let id = existing?.id
    if (!id) {
      const created = await payload.create({
        collection: 'activities',
        locale: first,
        data: {
          ...fields(base),
          heroImage: typeof p.heroImage === 'object' ? p.heroImage?.id : p.heroImage,
          type,
          languages,
          wpId: p.wpId ?? undefined,
          _status: 'published',
        } as never,
        context: ctx(),
      })
      id = created.id
    }
    const second = first === 'en' ? zh : en
    if (second.title) {
      await payload.update({
        collection: 'activities',
        id,
        locale: first === 'en' ? 'zh' : 'en',
        data: { ...fields(second), _status: 'published' } as never,
        context: ctx(),
      })
    }
    moved.push(p.id)
    report.push(`${base.title} → activity ${id} (${type})${existing ? ', updated' : ''}`)
  }

  if (opts.deletePosts && moved.length === posts.length) {
    for (const id of moved) await payload.delete({ collection: 'posts', id, context: ctx() })
    for (const c of [activitiesCat, sportsCat, artsCat]) {
      if (c) await payload.delete({ collection: 'categories', id: c.id, context: ctx() })
    }
    report.push(`Deleted ${moved.length} old posts and the activities, sports and arts categories`)
  }
  return report
}
