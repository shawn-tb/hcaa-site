import Image from 'next/image'
import React from 'react'

import type { Media, Post } from '@/payload-types'
import { localePath, type Locale } from '@/i18n/config'

import RichText from '@/components/RichText'
import { TitleBar } from '@/components/site/TitleBar'
import { activityPosts } from '@/blocks/ActivityList/Component'
import { ACTIVITY_EMAIL, ActivityCard, activityLabels, lines, splitSession } from './shared'

const hubPath = { en: '/activities', zh: '/例常活动' }

/** Is this post one of the regular activities (badminton, choir, ...)? */
export const isActivity = (post: Post) =>
  (post.categories || []).some((c) => typeof c === 'object' && c?.slug === 'activities')

export async function ActivityView({ post, locale }: { post: Post; locale: Locale }) {
  const t = activityLabels[locale]
  const image = post.heroImage && typeof post.heroImage === 'object' ? (post.heroImage as Media) : null
  const sessions = lines(post.activity?.schedule)
  // Same kind of activity first (sports with sports), then the rest
  const kind = (post.categories || []).find((c) => typeof c === 'object' && c?.slug !== 'activities')
  const kindId = typeof kind === 'object' ? kind?.id : undefined
  const siblings = kindId ? (await activityPosts(locale, kindId)).filter((p) => p.id !== post.id) : []
  const more = siblings.slice(0, 3)
  // Some activities are run by a partner body with its own address (volleyball)
  const email = JSON.stringify(post.content || '').match(/[\w.+-]+@[\w-]+\.[\w.-]+/)?.[0] || ACTIVITY_EMAIL

  return (
    <article className="activity" lang={locale === 'zh' ? 'zh-Hans' : 'en'}>
      <TitleBar
        crumbs={[{ label: t.activities, href: localePath(locale, hubPath[locale]) }]}
        locale={locale}
        title={post.title}
      />
      <div className="site-container activity__layout">
        <div className="activity__main">
          {image?.url && (
            <div className="activity__image">
              <Image alt="" fill priority sizes="(max-width: 900px) 100vw, 640px" src={image.url} />
            </div>
          )}
          <div className="activity__content">
            {post.content && <RichText data={post.content} enableGutter={false} enableProse={false} />}
          </div>
        </div>
        <aside className="activity__panel">
          {sessions.length > 0 && (
            <div className="activity__fact">
              <h2 className="activity__label">{t.when}</h2>
              <ul className="activity__sessions">
                {sessions.map((l) => {
                  const [day, time] = splitSession(l)
                  return (
                    <li key={l}>
                      <span className="activity__day">{day}</span>
                      {time
                        .split(/\s+(?:and|和)\s+/)
                        .filter(Boolean)
                        .map((range) => (
                          <span className="activity__time" key={range}>
                            {range}
                          </span>
                        ))}
                    </li>
                  )
                })}
              </ul>
            </div>
          )}
          {post.activity?.venue && (
            <div className="activity__fact">
              <h2 className="activity__label">{t.where}</h2>
              <p className="activity__venue">{post.activity.venue}</p>
            </div>
          )}
          <a className="activity__ask" href={`mailto:${email}?subject=${encodeURIComponent(post.title)}`}>
            {t.ask}
          </a>
        </aside>
      </div>
      {more.length > 0 && (
        <section className="activity__more">
          <div className="site-container">
            <h2 className="activities__group-title">{t.more}</h2>
            <ul className="activities__grid">
              {more.map((p) => (
                <ActivityCard key={p.id} locale={locale} post={p} />
              ))}
            </ul>
          </div>
        </section>
      )}
    </article>
  )
}
