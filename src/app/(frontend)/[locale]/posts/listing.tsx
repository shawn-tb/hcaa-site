import configPromise from '@payload-config'
import Image from 'next/image'
import Link from 'next/link'
import { newsWhere } from '@/utilities/newsWhere'
import { getPayload } from 'payload'
import React from 'react'

import type { Media } from '@/payload-types'
import { localePath, postPath, type Locale } from '@/i18n/config'
import { TitleBar } from '@/components/site/TitleBar'
import { formatPostDate } from '@/components/site/formatDate'

export const POSTS_PER_PAGE = 12

export const postsHeading: Record<Locale, string> = { en: 'News', zh: '最新动态' }

/** Only posts that have a version in the visitor's language, newest first. */
export async function findPosts(locale: Locale, page = 1) {
  const payload = await getPayload({ config: configPromise })
  return payload.find({
    collection: 'posts',
    locale,
    fallbackLocale: false,
    depth: 1,
    limit: POSTS_PER_PAGE,
    page,
    sort: '-publishedAt',
    overrideAccess: false,
    where: await newsWhere(payload, locale),
    select: { title: true, slug: true, publishedAt: true, heroImage: true, meta: true },
  })
}

const pager = { en: ['Previous', 'Next', 'Page'], zh: ['上一页', '下一页', '页'] }

export function PostsListing({
  locale,
  posts,
}: {
  locale: Locale
  posts: Awaited<ReturnType<typeof findPosts>>
}) {
  const pageHref = (n: number) => localePath(locale, n === 1 ? '/posts' : `/posts/page/${n}`)
  return (
    <>
      <TitleBar locale={locale} title={postsHeading[locale]} />
      <div className="site-container page__body">
        <ul className="post-grid">
          {posts.docs.map((post) => {
            const img = post.heroImage && typeof post.heroImage === 'object' ? (post.heroImage as Media) : null
            const src = img?.sizes?.medium?.url || img?.url
            return (
              <li className="post-card" key={post.id}>
                <Link className="post-card__img" href={postPath(locale, post.slug || '')} tabIndex={-1}>
                  {src ? (
                    <Image alt="" height={img?.height || 400} sizes="(max-width: 767px) 100vw, 320px" src={src} width={img?.width || 600} />
                  ) : (
                    <Image alt="" className="post-card__placeholder" height={109} src="/hcaa-logo.png" width={228} />
                  )}
                </Link>
                <div className="post-card__body">
                  <h2 className="post-card__title">
                    <Link href={postPath(locale, post.slug || '')}>{post.title}</Link>
                  </h2>
                  <time className="post-date" dateTime={post.publishedAt || undefined}>
                    {formatPostDate(post.publishedAt, locale)}
                  </time>
                  {post.meta?.description && <p className="post-card__excerpt">{post.meta.description}</p>}
                </div>
              </li>
            )
          })}
        </ul>
        {posts.totalPages > 1 && (
          <nav aria-label={pager[locale][2]} className="pager">
            {posts.hasPrevPage && posts.prevPage && <Link href={pageHref(posts.prevPage)}>‹ {pager[locale][0]}</Link>}
            <span>
              {posts.page} / {posts.totalPages}
            </span>
            {posts.hasNextPage && posts.nextPage && <Link href={pageHref(posts.nextPage)}>{pager[locale][1]} ›</Link>}
          </nav>
        )}
      </div>
    </>
  )
}
