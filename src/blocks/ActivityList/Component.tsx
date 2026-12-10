import { getPayload } from 'payload'
import configPromise from '@payload-config'
import React from 'react'

import type { Activity, ActivityListBlock as Props } from '@/payload-types'
import type { Locale } from '@/i18n/config'
import { ActivityCard, Linkify } from '@/components/Activity/shared'

/** Published activities of one type in the visitor's language, A to Z */
export async function findActivities(locale: Locale, type: Activity['type']): Promise<Activity[]> {
  const payload = await getPayload({ config: configPromise })
  const res = await payload.find({
    collection: 'activities',
    locale,
    depth: 1,
    limit: 200,
    pagination: false,
    sort: 'title',
    where: {
      and: [{ type: { equals: type } }, { _status: { equals: 'published' } }, { languages: { in: [locale] } }],
    },
  })
  return res.docs
}

export async function ActivityListBlock({ intro, groups, contact, locale }: Props & { locale: Locale }) {
  const lists = await Promise.all(
    (groups || []).map(async (g) => {
      return { title: g.title, items: g.type ? await findActivities(locale, g.type) : [] }
    }),
  )
  return (
    <section className="activities">
      <div className="site-container">
        {intro && <p className="activities__intro">{intro}</p>}
        {lists.map(
          (l) =>
            l.items.length > 0 && (
              <div className="activities__group" key={l.title}>
                <h2 className="activities__group-title">
                  {l.title}
                  <span className="activities__count">{l.items.length}</span>
                </h2>
                <ul className="activities__grid">
                  {l.items.map((a) => (
                    <ActivityCard activity={a} key={a.id} locale={locale} />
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
