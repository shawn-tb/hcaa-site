import Link from 'next/link'
import React from 'react'

import type { CtaBandBlock as Props } from '@/payload-types'
import type { Locale } from '@/i18n/config'
import { linkHref, newTabProps } from '@/components/site/linkHref'

export const CtaBandBlock: React.FC<Props & { locale: Locale }> = ({ heading, link, locale }) => {
  const href = linkHref(link, locale)
  return (
    <section className="cta-band">
      <div className="site-container cta-band__inner">
        <h2 className="cta-band__heading">{heading}</h2>
        {href && link?.label && (
          <Link className="cta-band__button" href={href} {...newTabProps(link)}>
            {link.label}
          </Link>
        )}
      </div>
    </section>
  )
}
