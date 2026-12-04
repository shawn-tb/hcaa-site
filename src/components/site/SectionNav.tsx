import Link from 'next/link'
import React from 'react'

import type { Locale } from '@/i18n/config'
import { getCachedGlobal } from '@/utilities/getGlobals'
import { linkHref } from '@/components/site/linkHref'

export type SectionLink = { label: string; href: string; current: boolean }
export type Section = { title: string; parent: { label: string; href: string }; links: SectionLink[] }

const norm = (href: string) => {
  try {
    return decodeURIComponent(href).replace(/\/$/, '') || '/'
  } catch {
    return href
  }
}

/**
 * Finds the main-menu group (a top item with dropdown items) that contains the
 * current page, so its pages can share a section menu. Built from the Header
 * global, so editing the menu in the admin updates the section menus too.
 */
export async function getSection(locale: Locale, url: string): Promise<Section | null> {
  const header = await getCachedGlobal('header', 1, locale)()
  const here = norm(url)
  for (const item of header?.navItems || []) {
    const subs = item.subItems || []
    const parentHref = linkHref(item.link, locale)
    if (!subs.length || !parentHref || parentHref === '#' || /^https?:/.test(parentHref)) continue
    const links: SectionLink[] = [
      { label: item.link?.label || '', href: parentHref, current: norm(parentHref) === here },
      ...subs.flatMap((s) => {
        const href = linkHref(s.link, locale)
        return href && !/^https?:/.test(href) ? [{ label: s.link?.label || '', href, current: norm(href) === here }] : []
      }),
    ]
    // Skip dropdown entries that repeat the parent page (e.g. Publications › Hua Ling)
    const unique = links.filter((l, i) => links.findIndex((o) => norm(o.href) === norm(l.href)) === i)
    if (unique.some((l) => l.current)) {
      return { title: item.link?.label || '', parent: { label: item.link?.label || '', href: parentHref }, links: unique }
    }
  }
  return null
}

export function SectionNav({ section }: { section: Section }) {
  return (
    <nav aria-label={section.title} className="section-nav">
      <div className="site-container">
        <ul className="section-nav__list">
          {section.links.map((l) => (
            <li key={l.href}>
              <Link aria-current={l.current ? 'page' : undefined} className="section-nav__link" href={l.href}>
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  )
}
