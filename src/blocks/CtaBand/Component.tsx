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
            <svg aria-hidden="true" height="18" viewBox="0 0 24 24" width="18">
              <path d="M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10Zm0 2c-4.4 0-9 2.2-9 5v3h18v-3c0-2.8-4.6-5-9-5Z" fill="currentColor" />
            </svg>
          </Link>
        )}
      </div>
    </section>
  )
}
