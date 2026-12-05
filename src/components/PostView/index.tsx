import React from 'react'

import type { Post } from '@/payload-types'
import { localePath, type Locale } from '@/i18n/config'

import RichText from '@/components/RichText'
import { TitleBar } from '@/components/site/TitleBar'
import { formatPostDate } from '@/components/site/formatDate'

const newsLabel = { en: 'News', zh: '最新动态' }

export function PostView({ post, locale }: { post: Post; locale: Locale }) {
  const categories = (post.categories || []).filter((c) => typeof c === 'object')
  return (
    <article lang={locale === 'zh' ? 'zh-Hans' : 'en'}>
      <TitleBar
        as="p"
        crumbs={[{ label: newsLabel[locale], href: localePath(locale, '/posts') }]}
        locale={locale}
        title={newsLabel[locale]}
      />
      <div className="site-container post">
        <header className="post__header">
          <h1 className="post__title">{post.title}</h1>
          <p className="post__meta">
            <time dateTime={post.publishedAt || undefined}>{formatPostDate(post.publishedAt, locale)}</time>
            {categories.length > 0 && (
              <>
                {' / '}
                {categories.map((c) => (typeof c === 'object' ? c.title : '')).join(', ')}
              </>
            )}
          </p>
        </header>
        <div className="post__content">
          {post.content && <RichText data={post.content} enableGutter={false} enableProse={false} />}
        </div>
      </div>
    </article>
  )
}
