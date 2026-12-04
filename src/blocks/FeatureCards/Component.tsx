import Image from 'next/image'
import Link from 'next/link'
import React from 'react'

import type { FeatureCardsBlock as Props, Media } from '@/payload-types'
import type { Locale } from '@/i18n/config'
import { linkHref } from '@/components/site/linkHref'

export const FeatureCardsBlock: React.FC<Props & { locale: Locale }> = ({ cards, overlapPrevious, locale }) => {
  return (
    <section className={overlapPrevious ? 'feature-cards feature-cards--overlap' : 'feature-cards'}>
      <div className="site-container">
        <div className="feature-cards__panel">
          {(cards || []).map((card, i) => {
            const img = card.image && typeof card.image === 'object' ? (card.image as Media) : null
            const href = linkHref(card.link, locale)
            const picture = img?.url ? (
              <Image alt={img.alt || ''} className="feature-cards__img" height={img.height || 300} sizes="(max-width: 767px) 100vw, 320px" src={img.url} width={img.width || 760} />
            ) : null
            return (
              <article className="feature-cards__card" key={card.id || i}>
                {picture && (href ? <Link href={href} tabIndex={-1}>{picture}</Link> : picture)}
                <h3 className="feature-cards__title">{href ? <Link href={href}>{card.title}</Link> : card.title}</h3>
                {card.text && <p>{card.text}</p>}
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
