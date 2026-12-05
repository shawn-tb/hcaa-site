import type { Payload } from 'payload'

/**
 * Turns the seven WordPress photo posts into photo albums: their images move from
 * the post body into album.photos, they get Chinese titles, and the Photo Gallery
 * page lists them. Safe to re-run: posts that already have photos keep them.
 */
const ctx = () => ({ disableRevalidate: true })

const ALBUMS: { wpId: number; en: string; zh: string }[] = [
  { wpId: 6425, en: '2024 Founder’s Day Dinner', zh: '2024年创校日晚宴' },
  { wpId: 6212, en: '2024 Lunar New Year Celebration', zh: '2024年新春团拜' },
  { wpId: 6023, en: 'Premiere of the HCAA Centennial Documentary', zh: '华中校友会成立100周年会庆纪录片《承先启后》首映礼' },
  { wpId: 5798, en: 'HCAA Dance Troupe Performance', zh: '华中校友会舞蹈团呈献舞蹈专场：恰同学少年 ∙ 圆梦篇' },
  { wpId: 5644, en: '2023 Lunar New Year Celebration', zh: '2023年新春团拜' },
  { wpId: 4808, en: '2023 Founder’s Day Dinner', zh: '2023年创校日晚宴' },
  { wpId: 4275, en: '2022 Lunar New Year Celebration', zh: '2022年新春团拜' },
]

type Node = { type?: string; fields?: { blockType?: string; media?: number | { id: number } } }

export async function seedAlbums(payload: Payload) {
  const report: string[] = []
  const photosCat = (
    await payload.find({ collection: 'categories', where: { slug: { equals: 'photos' } }, limit: 1, depth: 0 })
  ).docs[0]

  for (const a of ALBUMS) {
    const post = (
      await payload.find({ collection: 'posts', where: { wpId: { equals: a.wpId } }, limit: 1, depth: 0, locale: 'en' })
    ).docs[0]
    if (!post) {
      report.push(`${a.wpId}: missing`)
      continue
    }
    const children = ((post.content as { root?: { children?: Node[] } } | null)?.root?.children || []) as Node[]
    const fromBody = children
      .filter((n) => n.type === 'block' && n.fields?.blockType === 'mediaBlock' && n.fields.media)
      .map((n) => (typeof n.fields!.media === 'object' ? n.fields!.media!.id : (n.fields!.media as number)))
    const existing = (post.album?.photos || []).map((p) => (typeof p === 'object' ? p.id : p))
    const photos = existing.length ? existing : [...new Set(fromBody)]
    if (!photos.length) {
      report.push(`${a.en}: no photos found, skipped`)
      continue
    }
    const categories = [
      ...new Set([...(post.categories || []).map((c) => (typeof c === 'object' ? c.id : c)), ...(photosCat ? [photosCat.id] : [])]),
    ]

    await payload.update({
      collection: 'posts',
      id: post.id,
      locale: 'en',
      data: {
        title: a.en,
        album: { photos },
        content: null,
        categories,
        languages: ['en', 'zh'],
        heroImage: post.heroImage ?? photos[0] ?? null,
        _status: 'published',
      },
      context: ctx(),
    })
    await payload.update({
      collection: 'posts',
      id: post.id,
      locale: 'zh',
      data: { title: a.zh, slug: post.slug, content: null, _status: 'published' },
      context: ctx(),
    })
    report.push(`${a.en}: ${photos.length} photos`)
  }

  const gallery = (
    await payload.find({ collection: 'pages', where: { slug: { equals: 'photo-gallery' } }, limit: 1, depth: 0, locale: 'en' })
  ).docs[0]
  if (gallery) {
    const pages = {
      en: { title: 'Photo Gallery', intro: 'Photos from our events, newest first. Open an album to see every photo.' },
      zh: { title: '活动相册', intro: '校友会活动照片，按时间排列。点击相册查看全部照片。' },
    }
    for (const locale of ['en', 'zh'] as const) {
      await payload.update({
        collection: 'pages',
        id: gallery.id,
        locale,
        data: {
          title: pages[locale].title,
          layout: [{ blockType: 'albumIndex', intro: pages[locale].intro }] as never,
          _status: 'published',
        },
        context: ctx(),
      })
    }
    report.push('Photo Gallery page updated')
  } else report.push('photo-gallery page missing')
  return report
}
