import Image from 'next/image'
import Link from 'next/link'
import React from 'react'

import type { Locale } from '@/i18n/config'
import { localePath } from '@/i18n/config'
import { getCachedGlobal } from '@/utilities/getGlobals'
import { linkHref, newTabProps } from '@/components/site/linkHref'
import { LanguageSwitcher } from './LanguageSwitcher'

const t = {
  en: { menu: 'Menu', home: 'Hwa Chong Alumni Association home' },
  zh: { menu: '菜单', home: '华中校友会主页' },
}

export async function Header({ locale }: { locale: Locale }) {
  const header = await getCachedGlobal('header', 1, locale)()
  const items = header?.navItems || []

  const nav = (
    <ul className="site-nav__list">
      {items.map((item, i) => {
        const href = linkHref(item.link, locale)
        const subs = item.subItems || []
        return (
          <li className={subs.length ? 'site-nav__item has-sub' : 'site-nav__item'} key={item.id || i}>
            {href && href !== '#' ? (
              <Link className="site-nav__link" href={href} {...newTabProps(item.link)}>
                {item.link?.label}
              </Link>
            ) : (
              <span className="site-nav__link" tabIndex={0}>
                {item.link?.label}
              </span>
            )}
            {subs.length > 0 && (
              <ul className="site-nav__sub">
                {subs.map((sub, j) => {
                  const subHref = linkHref(sub.link, locale)
                  return subHref ? (
                    <li key={sub.id || j}>
                      <Link href={subHref} {...newTabProps(sub.link)}>
                        {sub.link?.label}
                      </Link>
                    </li>
                  ) : null
                })}
              </ul>
            )}
          </li>
        )
      })}
    </ul>
  )

  return (
    <header className="site-header">
      <div className="site-topbar">
        <div className="site-container site-topbar__inner">
          <LanguageSwitcher locale={locale} />
        </div>
      </div>
      <div className="site-container site-header__main">
        <Link aria-label={t[locale].home} className="site-logo" href={localePath(locale, '/')}>
          <Image alt="" height={109} priority src="/hcaa-logo.png" width={228} />
        </Link>
        <nav aria-label={t[locale].menu} className="site-nav">
          {nav}
        </nav>
        <button className="site-nav__toggle" popoverTarget="site-mobile-nav" type="button">
          <span aria-hidden="true" className="site-nav__burger" />
          <span className="sr-only">{t[locale].menu}</span>
        </button>
        <nav aria-label={t[locale].menu} className="site-mobile-nav" id="site-mobile-nav" popover="auto">
          {nav}
        </nav>
      </div>
    </header>
  )
}
