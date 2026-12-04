import Image from 'next/image'
import React from 'react'

import type { HeroBannerBlock as Props, Media } from '@/payload-types'

export const HeroBannerBlock: React.FC<Props> = ({ image, height, focus }) => {
  const img = image && typeof image === 'object' ? (image as Media) : null
  if (!img?.url) return null
  return (
    <section className={`hero-banner hero-banner--${height || 'large'}`}>
      <Image
        alt={img.alt || ''}
        className="hero-banner__img"
        fill
        priority
        sizes="100vw"
        src={img.url}
        style={{ objectPosition: `50% ${focus === 'center' ? '50%' : focus === 'bottom' ? '100%' : '0%'}` }}
      />
    </section>
  )
}
