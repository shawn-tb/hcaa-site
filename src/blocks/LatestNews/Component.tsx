import configPromise from '@payload-config'
import Image from 'next/image'
import Link from 'next/link'
import { getPayload } from 'payload'
import React from 'react'

import type { LatestNewsBlock as Props, Media } from '@/payload-types'
import { postPath, type Locale } from '@/i18n/config'
import { formatPostDate } from '@/components/site/formatDate'

export const LatestNewsBlock: React.FC<Props & { locale: Locale }> = async ({ heading, count, locale }) => {
  const payload = await getPayload({ config: configPromise })
  const { docs } = await payload.find({
    collection: 'posts',
    locale,
    fallbackLocale: false,
    limit: count || 5,
    depth: 1,
    sort: '-publishedAt',
    overrideAccess: false,
    where: { languages: { contains: locale } },
    select: { title: true, slug: true, publishedAt: true, heroImage: true, meta: true },
  })
  const [first, ...rest] = docs
  const imageOf = (p: (typeof docs)[number]) =>
    p.heroImage && typeof p.heroImage === 'object' ? (p.heroImage as Media) : null

  return (
    <section className="latest-news">
      <div className="site-container">
        <div className="latest-news__panel">
          <h2 className="section-heading">{heading}</h2>
          <div className="latest-news__grid">
            {first && (
              <article className="latest-news__hero">
                {imageOf(first)?.url && (
                  <Link className="latest-news__hero-img" href={postPath(locale, first.slug || '')} tabIndex={-1}>
                    <Image alt="" height={imageOf(first)!.height || 400} sizes="(max-width: 767px) 100vw, 330px" src={imageOf(first)!.url!} width={imageOf(first)!.width || 600} />
                  </Link>
                )}
                <time className="post-date" dateTime={first.publishedAt || undefined}>{formatPostDate(first.publishedAt, locale)}</time>
                <h3 className="latest-news__title">
                  <Link href={postPath(locale, first.slug || '')}>{first.title}</Link>
                </h3>
                {first.meta?.description && <p className="latest-news__excerpt">{first.meta.description}</p>}
              </article>
            )}
            <ul className="latest-news__list">
              {rest.map((post) => {
                const img = imageOf(post)
                const thumb = img?.sizes?.thumbnail?.url || img?.url
                return (
                  <li key={post.id}>
                    <Link className="latest-news__thumb" href={postPath(locale, post.slug || '')} tabIndex={-1}>
                      {thumb ? (
                        <Image alt="" height={48} src={thumb} width={48} />
                      ) : (
                        <svg aria-hidden="true" height="16" viewBox="0 0 24 24" width="16"><path d="M3 17.3V21h3.7L17.8 9.9l-3.7-3.7L3 17.3ZM20.7 7a1 1 0 0 0 0-1.4l-2.3-2.3a1 1 0 0 0-1.4 0l-1.8 1.8 3.7 3.7L20.7 7Z" fill="currentColor" /></svg>
                      )}
                    </Link>
                    <div>
                      <time className="post-date" dateTime={post.publishedAt || undefined}>{formatPostDate(post.publishedAt, locale)}</time>
                      <h3 className="latest-news__item-title">
                        <Link href={postPath(locale, post.slug || '')}>{post.title}</Link>
                      </h3>
                    </div>
                  </li>
                )
              })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
