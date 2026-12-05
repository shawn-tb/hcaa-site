import React from 'react'

import type { ContactBlock as Props } from '@/payload-types'
import type { Locale } from '@/i18n/config'

const labels = {
  en: {
    visit: 'Visit us',
    hours: 'Office hours',
    directions: 'Get directions',
    map: 'Map showing the Hwa Chong Alumni Association',
    action: { email: 'Send an email', phone: 'Call', whatsapp: 'Message on WhatsApp' },
  },
  zh: {
    visit: '地址',
    hours: '秘书处办公时间',
    directions: '查看路线',
    map: '华中校友会地图',
    action: { email: '发电邮', phone: '拨电话', whatsapp: 'WhatsApp 联系' },
  },
}

const digits = (s: string) => s.replace(/[^\d+]/g, '')

function hrefFor(kind: string, value: string) {
  if (kind === 'email') return `mailto:${value}`
  if (kind === 'phone') return `tel:${digits(value)}`
  return `https://wa.me/${digits(value).replace(/^\+/, '')}`
}

export function ContactBlock({ intro, channels, address, mapQuery, hours, locale }: Props & { locale: Locale }) {
  const t = labels[locale]
  const query = mapQuery || address?.replace(/\n/g, ', ') || ''
  return (
    <section className="contact">
      <div className="site-container contact__grid">
        <div className="contact__reach">
          {intro && <p className="contact__intro">{intro}</p>}
          {channels && channels.length > 0 && (
            <ul className="contact__channels">
              {channels.map((c) => (
                <li key={c.id || c.value}>
                  <a
                    className="contact__channel"
                    href={hrefFor(c.kind, c.value)}
                    {...(c.kind === 'whatsapp' ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  >
                    <span className="contact__label">{c.label}</span>
                    <span className="contact__value">{c.value}</span>
                    <span className="contact__action">{t.action[c.kind]}</span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
        <aside className="contact__visit">
          {address && (
            <div className="contact__fact">
              <h2 className="contact__label">{t.visit}</h2>
              <p className="contact__address">{address}</p>
              {query && (
                <a
                  className="contact__directions"
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  {t.directions}
                </a>
              )}
            </div>
          )}
          {hours && hours.length > 0 && (
            <div className="contact__fact">
              <h2 className="contact__label">{t.hours}</h2>
              <dl className="contact__hours">
                {hours.map((h) => (
                  <div key={h.id || h.days}>
                    <dt>{h.days}</dt>
                    <dd>{h.time}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </aside>
      </div>
      {query && (
        <div className="site-container">
          <iframe
            className="contact__map"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            src={`https://maps.google.com/maps?q=${encodeURIComponent(query)}&z=16&output=embed`}
            title={t.map}
          />
        </div>
      )}
    </section>
  )
}
