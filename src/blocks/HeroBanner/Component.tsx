import Image from 'next/image'
import React from 'react'

import type { HeroBannerBlock as Props, Media } from '@/payload-types'

export const HeroBannerBlock: React.FC<Props> = ({ image, height, focus, heading, tagline, sideText }) => {
  const img = image && typeof image === 'object' ? (image as Media) : null
  if (!img?.url) return null
  const hasCopy = Boolean(heading || tagline)
  return (
    <section className={`hero-banner hero-banner--${height || 'large'}${hasCopy ? ' hero-banner--with-copy' : ''}`}>
      <Image
        alt={hasCopy ? '' : img.alt || ''}
        className="hero-banner__img"
        fill
        priority
        sizes="100vw"
        src={img.url}
        style={{ objectPosition: `50% ${focus === 'center' ? '50%' : focus === 'bottom' ? '100%' : '0%'}` }}
      />
      {hasCopy && (
        <div className="site-container hero-banner__copy">
          {tagline && <p className="hero-banner__tagline">{tagline}</p>}
          {heading && <h1 className="hero-banner__title">{heading}</h1>}
        </div>
      )}
      {sideText && (
        <p className="hero-banner__plaque" lang="zh-Hans">
          {sideText}
        </p>
      )}
    </section>
  )
}
