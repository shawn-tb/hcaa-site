import Image from 'next/image'
import Link from 'next/link'
import React from 'react'

import type { Activity, Media } from '@/payload-types'
import { postPath, type Locale } from '@/i18n/config'

export const activityLabels = {
  en: { activities: 'Activities', when: 'When', where: 'Where', ask: 'Ask about joining', more: 'More activities', contact: 'Contact us for details' },
  zh: { activities: '例常活动', when: '时间', where: '地点', ask: '询问参加详情', more: '其他活动', contact: '详情请联系我们' },
}

export const ACTIVITY_EMAIL = 'admin@hcalumni.sg'

export const lines = (s?: string | null) => (s || '').split('\n').map((l) => l.trim()).filter(Boolean)

/** "Every Tuesday: 7:30 PM – 9:30 PM" → ["Every Tuesday", "7:30 PM – 9:30 PM"] */
export function splitSession(line: string): [string, string] {
  const m = line.match(/^([^:：]+?)\s*[:：]\s*(\d.*)$/)
  return m ? [m[1], m[2]] : [line, '']
}

/** Turns email addresses in plain text into mailto links */
export function Linkify({ text }: { text: string }) {
  const parts = text.split(/([\w.+-]+@[\w-]+(?:\.[\w-]+)+)/g)
  return (
    <>
      {parts.map((p, i) => (i % 2 ? <a href={`mailto:${p}`} key={i}>{p}</a> : p))}
    </>
  )
}

export const imageOf = (a: Activity) => (a.heroImage && typeof a.heroImage === 'object' ? (a.heroImage as Media) : null)

export function ActivityCard({ activity, locale }: { activity: Activity; locale: Locale }) {
  const image = imageOf(activity)
  const sessions = lines(activity.schedule)
  return (
    <li className="activity-card">
      <Link className="activity-card__link" href={postPath(locale, activity.slug || '')}>
        <span className="activity-card__image">
          {image?.url && <Image alt="" fill sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 340px" src={image.url} />}
        </span>
        <span className="activity-card__body">
          <span className="activity-card__title">{activity.title}</span>
          {sessions.length > 0 ? (
            <span className="activity-card__sessions">
              {sessions.map((l) => {
                const [day, time] = splitSession(l)
                return (
                  <span className="activity-card__session" key={l}>
                    <span>{day}</span>
                    {time && <span className="activity-card__time">{time}</span>}
                  </span>
                )
              })}
            </span>
          ) : (
            <span className="activity-card__note">{activityLabels[locale].contact}</span>
          )}
          {activity.venue && <span className="activity-card__venue">{activity.venue}</span>}
        </span>
      </Link>
    </li>
  )
}
