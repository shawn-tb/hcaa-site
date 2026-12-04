import Image from 'next/image'
import Link from 'next/link'
import React from 'react'

import type { FeatureCardsBlock as Props, Media } from '@/payload-types'
import type { Locale } from '@/i18n/config'
import { linkHref } from '@/components/site/linkHref'

const more = { en: 'Find out more', zh: '了解更多' }

export const FeatureCardsBlock: React.FC<Props & { locale: Locale }> = ({ cards, locale }) => {
  return (
    <section className="feature-cards">
      <div className="site-container feature-cards__grid">
        {(cards || []).map((card, i) => {
          const img = card.image && typeof card.image === 'object' ? (card.image as Media) : null
          const href = linkHref(card.link, locale)
          return (
            <article className="feature-cards__item" key={card.id || i}>
              {img?.url && (
                <div className="feature-cards__media">
                  <Image alt="" className="feature-cards__img" height={img.height || 300} sizes="(max-width: 767px) 100vw, 380px" src={img.url} width={img.width || 760} />
                </div>
              )}
              <h3 className="feature-cards__title">
                {href ? (
                  <Link className="feature-cards__link" href={href}>
                    {card.title}
                  </Link>
                ) : (
                  card.title
                )}
              </h3>
              {card.text && <p className="feature-cards__text">{card.text}</p>}
              {href && (
                <span aria-hidden="true" className="feature-cards__more">
                  {more[locale]}
                </span>
              )}
            </article>
          )
        })}
      </div>
    </section>
  )
}
