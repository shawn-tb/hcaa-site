import configPromise from '@payload-config'
import Image from 'next/image'
import Link from 'next/link'
import { newsWhere } from '@/utilities/newsWhere'
import { getPayload } from 'payload'
import React from 'react'

import type { Media } from '@/payload-types'
import { postPath, type Locale } from '@/i18n/config'
import { getCachedGlobal } from '@/utilities/getGlobals'
import { linkHref, newTabProps } from '@/components/site/linkHref'
import { formatPostDate } from '@/components/site/formatDate'

const brand = {
  en: { name: 'Hwa Chong Alumni Association', other: '华中校友会' },
  zh: { name: '华中校友会', other: 'Hwa Chong Alumni Association' },
}

export async function Footer({ locale }: { locale: Locale }) {
  const footer = await getCachedGlobal('footer', 1, locale)()
  const payload = await getPayload({ config: configPromise })
  const latest = await payload.find({
    collection: 'posts',
    locale,
    fallbackLocale: false,
    limit: 3,
    depth: 1,
    sort: '-publishedAt',
    overrideAccess: false,
    where: await newsWhere(payload, locale),
    select: { title: true, slug: true, publishedAt: true, heroImage: true },
  })

  return (
    <footer className="site-footer">
      <div className="site-container site-footer__grid">
        <section className="site-footer__brand">
          <p className="site-footer__name">{brand[locale].name}</p>
          <p className="site-footer__other" lang={locale === 'en' ? 'zh-Hans' : 'en'}>
            {brand[locale].other}
          </p>
          <h3 className="site-footer__title">{footer?.addressTitle}</h3>
          <p className="site-footer__address">{footer?.address}</p>
        </section>
        <section>
          <h3 className="site-footer__title">{footer?.linksTitle}</h3>
          <ul className="site-footer__links">
            {(footer?.navItems || []).map((item, i) => {
              const href = linkHref(item.link, locale)
              return href ? (
                <li key={item.id || i}>
                  <Link href={href} {...newTabProps(item.link)}>
                    {item.link?.label}
                  </Link>
                </li>
              ) : null
            })}
          </ul>
        </section>
        <section>
          <h3 className="site-footer__title">{footer?.newsTitle}</h3>
          <ul className="site-footer__news">
            {latest.docs.map((post) => {
              const img = post.heroImage && typeof post.heroImage === 'object' ? (post.heroImage as Media) : null
              const thumb = img?.sizes?.thumbnail?.url || img?.url
              return (
                <li key={post.id}>
                  <Link href={postPath(locale, post.slug || '')}>
                    <span className="site-footer__thumb">
                      {thumb ? <Image alt="" height={56} src={thumb} width={56} /> : <Image alt="" height={56} src="/hcaa-logo.png" width={56} />}
                    </span>
                    <span>
                      <strong>{post.title}</strong>
                      <time dateTime={post.publishedAt || undefined}>{formatPostDate(post.publishedAt, locale)}</time>
                    </span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </section>
      </div>
      <div className="site-socket">
        <div className="site-container">{footer?.copyright}</div>
      </div>
    </footer>
  )
}
