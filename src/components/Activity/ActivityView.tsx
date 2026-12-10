import Image from 'next/image'
import React from 'react'

import type { Activity } from '@/payload-types'
import { localePath, type Locale } from '@/i18n/config'

import RichText from '@/components/RichText'
import { TitleBar } from '@/components/site/TitleBar'
import { findActivities } from '@/blocks/ActivityList/Component'
import { ACTIVITY_EMAIL, ActivityCard, activityLabels, imageOf, lines, splitSession } from './shared'

const hubPath = { en: '/activities', zh: '/例常活动' }

export async function ActivityView({ activity, locale }: { activity: Activity; locale: Locale }) {
  const t = activityLabels[locale]
  const image = imageOf(activity)
  const sessions = lines(activity.schedule)
  // Three more of the same type (sports with sports)
  const more = (await findActivities(locale, activity.type)).filter((a) => a.id !== activity.id).slice(0, 3)
  const email = activity.contactEmail || ACTIVITY_EMAIL

  return (
    <article className="activity" lang={locale === 'zh' ? 'zh-Hans' : 'en'}>
      <TitleBar
        crumbs={[{ label: t.activities, href: localePath(locale, hubPath[locale]) }]}
        locale={locale}
        title={activity.title}
      />
      <div className="site-container activity__layout">
        <div className="activity__main">
          {image?.url && (
            <div className="activity__image">
              <Image alt="" fill priority sizes="(max-width: 900px) 100vw, 640px" src={image.url} />
            </div>
          )}
          <div className="activity__content">
            {activity.content && <RichText data={activity.content} enableGutter={false} enableProse={false} />}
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
          {activity.venue && (
            <div className="activity__fact">
              <h2 className="activity__label">{t.where}</h2>
              <p className="activity__venue">{activity.venue}</p>
            </div>
          )}
          <a className="activity__ask" href={`mailto:${email}?subject=${encodeURIComponent(activity.title)}`}>
            {t.ask}
          </a>
        </aside>
      </div>
      {more.length > 0 && (
        <section className="activity__more">
          <div className="site-container">
            <h2 className="activities__group-title">{t.more}</h2>
            <ul className="activities__grid">
              {more.map((a) => (
                <ActivityCard activity={a} key={a.id} locale={locale} />
              ))}
            </ul>
          </div>
        </section>
      )}
    </article>
  )
}
