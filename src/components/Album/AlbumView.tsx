import { getPayload } from 'payload'
import configPromise from '@payload-config'
import Link from 'next/link'
import React from 'react'

import type { Media, Post } from '@/payload-types'
import { localePath, postPath, type Locale } from '@/i18n/config'
import RichText from '@/components/RichText'
import { TitleBar } from '@/components/site/TitleBar'
import { AlbumGrid, type GridPhoto } from './AlbumGrid'
import { albumDate, albumLabels, findAlbums, galleryPath, sizedUrl, srcSet } from './shared'

export { isAlbum } from './shared'

export async function AlbumView({ post, locale }: { post: Post; locale: Locale }) {
  const t = albumLabels[locale]
  const ids = (post.album?.photos || []).map((p) => (typeof p === 'object' ? p.id : p))
  const payload = await getPayload({ config: configPromise })
  const docs = (
    await payload.find({ collection: 'media', depth: 0, limit: ids.length, pagination: false, where: { id: { in: ids } } })
  ).docs
  const byId = new Map(docs.map((m) => [m.id, m]))
  const media = ids.map((id) => byId.get(id)).filter((m): m is Media => Boolean(m?.url && m.width && m.height))

  const photos: GridPhoto[] = media.map((m, i) => ({
    id: m.id,
    thumb: sizedUrl(m, 600),
    srcSet: srcSet(m),
    full: m.url!,
    width: m.width!,
    height: m.height!,
    alt: m.alt || `${post.title}, ${i + 1}`,
  }))

  const albums = await findAlbums(locale, 0)
  const at = albums.findIndex((a) => a.id === post.id)
  const newer = at > 0 ? albums[at - 1] : null
  const older = at >= 0 ? albums[at + 1] : null
  const galleryHref = localePath(locale, galleryPath)
  const hasText = post.content?.root?.children?.some((c) =>
    JSON.stringify(c).replace(/"type":"text"|"text":""/g, '').includes('"text":'),
  )

  return (
    <article className="album" lang={locale === 'zh' ? 'zh-Hans' : 'en'}>
      <TitleBar crumbs={[{ label: t.gallery, href: galleryHref }]} locale={locale} title={post.title} />
      <div className="site-container">
        <header className="album__head">
          <p className="album__meta">
            <span>{albumDate(locale, post.publishedAt)}</span>
            <span>{t.photos(photos.length)}</span>
            {post.album?.credit && <span>{post.album.credit}</span>}
          </p>
          {hasText && post.content && (
            <div className="album__text">
              <RichText data={post.content} enableGutter={false} enableProse={false} />
            </div>
          )}
        </header>
        <AlbumGrid
          labels={{
            open: t.open(0, 0).replace('0', '{i}').replace('0', '{n}'),
            close: t.close,
            prev: t.prev,
            next: t.next,
            full: t.full,
            of: t.of(0, 0).replace('0', '{i}').replace('0', '{n}'),
          }}
          photos={photos}
          title={post.title}
        />
        <nav aria-label={t.all} className="album__pager">
          {older ? (
            <Link className="album__pager-link" href={postPath(locale, older.slug)} rel="prev">
              <span className="album__pager-label">{t.older}</span>
              <span className="album__pager-title">{older.title}</span>
            </Link>
          ) : (
            <span />
          )}
          <Link className="album__all" href={galleryHref}>
            {t.all}
          </Link>
          {newer ? (
            <Link className="album__pager-link album__pager-link--next" href={postPath(locale, newer.slug)} rel="next">
              <span className="album__pager-label">{t.newer}</span>
              <span className="album__pager-title">{newer.title}</span>
            </Link>
          ) : (
            <span />
          )}
        </nav>
      </div>
    </article>
  )
}
