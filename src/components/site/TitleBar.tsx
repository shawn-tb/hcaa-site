import Link from 'next/link'
import React from 'react'

import { localePath, type Locale } from '@/i18n/config'

const homeLabel = { en: 'Home', zh: '主页' }

/** The grey title bar with breadcrumbs that Enfold shows above every inner page */
export function TitleBar({
  title,
  locale,
  crumbs = [],
  as: Heading = 'h1',
}: {
  title: string
  locale: Locale
  crumbs?: { label: string; href: string }[]
  as?: 'h1' | 'p'
}) {
  return (
    <div className="title-bar">
      <div className="site-container title-bar__inner">
        <Heading className="title-bar__title">{title}</Heading>
        <nav aria-label="Breadcrumb" className="title-bar__crumbs">
          <ol>
            <li>
              <Link href={localePath(locale, '/')}>{homeLabel[locale]}</Link>
            </li>
            {crumbs.map((c) => (
              <li key={c.href}>
                <Link href={c.href}>{c.label}</Link>
              </li>
            ))}
            <li aria-current="page">{title}</li>
          </ol>
        </nav>
      </div>
    </div>
  )
}
