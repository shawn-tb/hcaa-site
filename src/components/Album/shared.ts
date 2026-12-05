import { getPayload } from 'payload'
import configPromise from '@payload-config'

import type { Media, Post } from '@/payload-types'
import type { Locale } from '@/i18n/config'

export const albumLabels = {
  en: {
    gallery: 'Photo Gallery',
    photos: (n: number) => (n === 1 ? '1 photo' : `${n} photos`),
    albums: (n: number) => (n === 1 ? '1 album' : `${n} albums`),
    latest: 'Latest album',
    view: 'View album',
    older: 'Older album',
    newer: 'Newer album',
    all: 'All albums',
    open: (i: number, n: number) => `Open photo ${i} of ${n}`,
    close: 'Close',
    prev: 'Previous photo',
    next: 'Next photo',
    full: 'Full size',
    of: (i: number, n: number) => `${i} of ${n}`,
  },
  zh: {
    gallery: '活动相册',
    photos: (n: number) => `${n}张照片`,
    albums: (n: number) => `${n}个相册`,
    latest: '最新相册',
    view: '查看相册',
    older: '上一个相册',
    newer: '下一个相册',
    all: '全部相册',
    open: (i: number, n: number) => `查看第${i}张照片，共${n}张`,
    close: '关闭',
    prev: '上一张',
    next: '下一张',
    full: '查看原图',
    of: (i: number, n: number) => `${i} / ${n}`,
  },
}

export const galleryPath = '/photo-gallery'

export function albumDate(locale: Locale, iso?: string | null) {
  if (!iso) return ''
  return new Intl.DateTimeFormat(locale === 'zh' ? 'zh-CN' : 'en-SG', {
    year: 'numeric',
    month: 'long',
    timeZone: 'Asia/Singapore',
  }).format(new Date(iso))
}

export const albumYear = (iso?: string | null) =>
  iso ? new Intl.DateTimeFormat('en-SG', { year: 'numeric', timeZone: 'Asia/Singapore' }).format(new Date(iso)) : ''

/** Payload's resized copies plus the original, for a srcset. No Vercel image optimisation needed. */
export function srcSet(m: Media) {
  const entries = new Map<number, string>()
  for (const s of Object.values(m.sizes || {})) {
    if (!s || typeof s !== 'object' || !('url' in s) || !s.url || !s.width) continue
    // Skip the cropped sizes, they change the shape of the photo
    if (s.height && m.width && m.height && Math.abs(s.width / s.height - m.width / m.height) > 0.02) continue
    entries.set(s.width, s.url)
  }
  if (m.url && m.width) entries.set(m.width, m.url)
  return [...entries].sort((a, b) => a[0] - b[0]).map(([w, url]) => `${url} ${w}w`).join(', ')
}

/** The smallest stored copy at least `min` pixels wide */
export function sizedUrl(m: Media, min: number) {
  const opts = Object.values(m.sizes || {})
    .filter((s): s is { url: string; width: number; height: number } =>
      Boolean(s && typeof s === 'object' && 'url' in s && s.url && s.width && s.height),
    )
    .filter((s) => !m.width || !m.height || Math.abs(s.width / s.height - m.width / m.height) <= 0.02)
    .sort((a, b) => a.width - b.width)
  return opts.find((s) => s.width >= min)?.url || m.url || ''
}

export const isAlbum = (post: Post) => Boolean(post.album?.photos?.length)

const idOf = (v: number | Media | null | undefined) => (v && typeof v === 'object' ? v.id : v) || null

export type AlbumSummary = {
  id: number
  title: string
  slug: string
  publishedAt?: string | null
  count: number
  cover: Media | null
  previews: Media[]
}

/** Every album, newest first, with its cover and three preview photos */
export async function findAlbums(locale: Locale, previews = 3): Promise<AlbumSummary[]> {
  const payload = await getPayload({ config: configPromise })
  const res = await payload.find({
    collection: 'posts',
    locale,
    fallbackLocale: 'en',
    depth: 0,
    limit: 500,
    pagination: false,
    sort: '-publishedAt',
    where: { and: [{ _status: { equals: 'published' } }, { languages: { contains: locale } }] },
    select: { title: true, slug: true, publishedAt: true, heroImage: true, album: true },
  })
  const albums = res.docs.filter((d) => d.album?.photos?.length && d.slug)
  const wanted = new Set<number>()
  const picks = albums.map((a) => {
    const ids = (a.album!.photos || []).map((p) => idOf(p)!).filter(Boolean)
    const cover = idOf(a.heroImage) || ids[0]
    // Spread the previews through the album rather than taking the first few
    const rest = ids.filter((i) => i !== cover)
    const step = Math.max(1, Math.floor(rest.length / (previews + 1)))
    const prev = Array.from({ length: Math.min(previews, rest.length) }, (_, k) => rest[(k + 1) * step - 1] ?? rest[k])
    ;[cover, ...prev].forEach((i) => i && wanted.add(i))
    return { a, ids, cover, prev }
  })
  const media = wanted.size
    ? (
        await payload.find({
          collection: 'media',
          depth: 0,
          limit: wanted.size,
          pagination: false,
          where: { id: { in: [...wanted] } },
        })
      ).docs
    : []
  const byId = new Map(media.map((m) => [m.id, m]))
  return picks.map(({ a, ids, cover, prev }) => ({
    id: a.id,
    title: a.title,
    slug: a.slug!,
    publishedAt: a.publishedAt,
    count: ids.length,
    cover: (cover && byId.get(cover)) || null,
    previews: prev.map((i) => byId.get(i)).filter(Boolean) as Media[],
  }))
}
