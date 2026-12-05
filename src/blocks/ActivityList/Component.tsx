import { getPayload } from 'payload'
import configPromise from '@payload-config'
import React from 'react'

import type { ActivityListBlock as Props, Post } from '@/payload-types'
import type { Locale } from '@/i18n/config'
import { ActivityCard, Linkify } from '@/components/Activity/shared'

export async function activityPosts(locale: Locale, categoryId: number): Promise<Post[]> {
  const payload = await getPayload({ config: configPromise })
  const res = await payload.find({
    collection: 'posts',
    locale,
    depth: 1,
    limit: 100,
    sort: 'title',
    where: {
      and: [
        { categories: { contains: categoryId } },
        { _status: { equals: 'published' } },
        { languages: { in: [locale] } },
      ],
    },
  })
  return res.docs
}

export async function ActivityListBlock({ intro, groups, contact, locale }: Props & { locale: Locale }) {
  const lists = await Promise.all(
    (groups || []).map(async (g) => {
      const id = typeof g.category === 'object' ? g.category?.id : g.category
      return { title: g.title, posts: id ? await activityPosts(locale, id) : [] }
    }),
  )
  return (
    <section className="activities">
      <div className="site-container">
        {intro && <p className="activities__intro">{intro}</p>}
        {lists.map(
          (l) =>
            l.posts.length > 0 && (
              <div className="activities__group" key={l.title}>
                <h2 className="activities__group-title">
                  {l.title}
                  <span className="activities__count">{l.posts.length}</span>
                </h2>
                <ul className="activities__grid">
                  {l.posts.map((p) => (
                    <ActivityCard key={p.id} locale={locale} post={p} />
                  ))}
                </ul>
              </div>
            ),
        )}
        {contact && (
          <p className="activities__contact">
            <Linkify text={contact} />
          </p>
        )}
      </div>
    </section>
  )
}
