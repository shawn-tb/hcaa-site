import Link from 'next/link'
import React from 'react'

import type { AlbumIndexBlock as Props, Media } from '@/payload-types'
import { postPath, type Locale } from '@/i18n/config'
import { albumDate, albumLabels, albumYear, findAlbums, sizedUrl, srcSet, type AlbumSummary } from '@/components/Album/shared'

function Photo({ m, sizes, eager }: { m?: Media | null; sizes: string; eager?: boolean }) {
  if (!m?.url) return <span className="album-card__blank" />
  return (
    <img
      alt=""
      decoding="async"
      height={m.height || undefined}
      loading={eager ? 'eager' : 'lazy'}
      sizes={sizes}
      src={sizedUrl(m, 600)}
      srcSet={srcSet(m)}
      width={m.width || undefined}
    />
  )
}

function AlbumCard({ album, locale }: { album: AlbumSummary; locale: Locale }) {
  const t = albumLabels[locale]
  const href = postPath(locale, album.slug)
  return (
    <li className="album-card">
      <Link className="album-card__link" href={href}>
        <span className="album-card__cover">
          <Photo m={album.cover} sizes="(max-width: 700px) 100vw, 320px" />
        </span>
        <span aria-hidden="true" className="album-card__strip">
          {album.previews.slice(0, 3).map((m) => (
            <span key={m.id}>
              <Photo m={m} sizes="110px" />
            </span>
          ))}
        </span>
        <span className="album-card__title">{album.title}</span>
        <span className="album-card__meta">
          <span>{albumDate(locale, album.publishedAt)}</span>
          <span>{t.photos(album.count)}</span>
        </span>
      </Link>
    </li>
  )
}

export async function AlbumIndexBlock({ intro, locale }: Props & { locale: Locale }) {
  const t = albumLabels[locale]
  const albums = await findAlbums(locale, 4)
  const [latest, ...rest] = albums
  if (!latest) return null

  const years: { year: string; items: AlbumSummary[] }[] = []
  for (const a of rest) {
    const year = albumYear(a.publishedAt)
    const g = years.at(-1)
    if (g && g.year === year) g.items.push(a)
    else years.push({ year, items: [a] })
  }
  const latestHref = postPath(locale, latest.slug)

  return (
    <section className="albums">
      <div className="site-container">
        {intro && <p className="albums__intro">{intro}</p>}

        <article className="albums__latest">
          <Link aria-hidden="true" className="albums__mosaic" href={latestHref} tabIndex={-1}>
            <span className="albums__mosaic-main">
              <Photo eager m={latest.cover} sizes="(max-width: 760px) 100vw, 620px" />
            </span>
            {latest.previews.slice(0, 4).map((m) => (
              <span className="albums__mosaic-cell" key={m.id}>
                <Photo eager m={m} sizes="(max-width: 760px) 25vw, 150px" />
              </span>
            ))}
          </Link>
          <div className="albums__latest-body">
            <p className="albums__kicker">{t.latest}</p>
            <h2 className="albums__latest-title">
              <Link href={latestHref}>{latest.title}</Link>
            </h2>
            <p className="albums__latest-meta">
              <span>{albumDate(locale, latest.publishedAt)}</span>
              <span>{t.photos(latest.count)}</span>
            </p>
            <Link className="albums__view" href={latestHref}>
              {t.view}
            </Link>
          </div>
        </article>

        {years.map((g) => (
          <section className="albums__year" key={g.year}>
            <h2 className="albums__year-title">
              {locale === 'zh' ? `${g.year}年` : g.year}
              <span className="albums__year-count">{t.albums(g.items.length)}</span>
            </h2>
            <ul className="albums__grid">
              {g.items.map((a) => (
                <AlbumCard album={a} key={a.id} locale={locale} />
              ))}
            </ul>
          </section>
        ))}
      </div>
    </section>
  )
}
