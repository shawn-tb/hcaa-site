import configPromise from '@payload-config'
import { getPayload } from 'payload'
import React from 'react'

import { CollectionArchive } from '@/components/CollectionArchive'
import { PageRange } from '@/components/PageRange'
import { Pagination } from '@/components/Pagination'
import type { Locale } from '@/i18n/config'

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
    where: { languages: { contains: locale } },
    select: { title: true, slug: true, categories: true, meta: true },
  })
}

export function PostsListing({
  locale,
  posts,
}: {
  locale: Locale
  posts: Awaited<ReturnType<typeof findPosts>>
}) {
  return (
    <div className="pt-24 pb-24">
      <div className="container mb-16">
        <div className="prose dark:prose-invert max-w-none">
          <h1>{postsHeading[locale]}</h1>
        </div>
      </div>

      <div className="container mb-8">
        <PageRange
          collection="posts"
          currentPage={posts.page}
          limit={POSTS_PER_PAGE}
          totalDocs={posts.totalDocs}
        />
      </div>

      <CollectionArchive posts={posts.docs} />

      <div className="container">
        {posts.page && posts.totalPages > 1 && (
          <Pagination page={posts.page} totalPages={posts.totalPages} />
        )}
      </div>
    </div>
  )
}
