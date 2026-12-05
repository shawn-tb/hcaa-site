import configPromise from '@payload-config'
import Image from 'next/image'
import Link from 'next/link'
import { newsWhere } from '@/utilities/newsWhere'
import { getPayload } from 'payload'
import React from 'react'

import type { LatestNewsBlock as Props, Media } from '@/payload-types'
import { localePath, postPath, type Locale } from '@/i18n/config'
import { formatPostDate } from '@/components/site/formatDate'

const allNews = { en: 'All news', zh: '全部动态' }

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
    where: await newsWhere(payload, locale),
    select: { title: true, slug: true, publishedAt: true, heroImage: true, meta: true },
  })
  if (!docs.length) return null
  const [first, ...rest] = docs
  const imageOf = (p: (typeof docs)[number]) =>
    p.heroImage && typeof p.heroImage === 'object' ? (p.heroImage as Media) : null
  const lead = imageOf(first)

  return (
    <section className="latest-news">
      <div className="site-container">
        <header className="latest-news__head">
          <h2 className="latest-news__heading">{heading}</h2>
          <Link className="latest-news__all" href={localePath(locale, '/posts')}>
            {allNews[locale]}
          </Link>
        </header>
        <div className="latest-news__grid">
          <article className="latest-news__lead">
            {lead?.url && (
              <div className="latest-news__lead-media">
                <Image alt="" fill sizes="(max-width: 767px) 100vw, 600px" src={lead.url} />
              </div>
            )}
            <time className="post-date" dateTime={first.publishedAt || undefined}>
              {formatPostDate(first.publishedAt, locale)}
            </time>
            <h3 className="latest-news__lead-title">
              <Link className="latest-news__link" href={postPath(locale, first.slug || '')}>
                {first.title}
              </Link>
            </h3>
            {first.meta?.description && <p className="latest-news__excerpt">{first.meta.description}</p>}
          </article>
          <ul className="latest-news__list">
            {rest.map((post) => {
              const img = imageOf(post)
              const thumb = img?.sizes?.thumbnail?.url || img?.url
              return (
                <li className="latest-news__item" key={post.id}>
                  <div className="latest-news__item-body">
                    <time className="post-date" dateTime={post.publishedAt || undefined}>
                      {formatPostDate(post.publishedAt, locale)}
                    </time>
                    <h3 className="latest-news__item-title">
                      <Link className="latest-news__link" href={postPath(locale, post.slug || '')}>
                        {post.title}
                      </Link>
                    </h3>
                  </div>
                  {thumb && <Image alt="" className="latest-news__thumb" height={80} src={thumb} width={80} />}
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </section>
  )
}
