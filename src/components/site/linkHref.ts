import type { Page, Post } from '@/payload-types'

import { localePath, type Locale } from '@/i18n/config'

export type SiteLink = {
  type?: 'reference' | 'custom' | null
  url?: string | null
  newTab?: boolean | null
  label?: string | null
  reference?: {
    relationTo: 'pages' | 'posts'
    value: Page | Post | string | number
  } | null
}

/** Pages and posts both live at the root (/slug, /zh/slug), like the old WordPress site. */
export function linkHref(link: SiteLink | null | undefined, locale: Locale): string | null {
  if (!link) return null
  if (link.type === 'reference') {
    const value = link.reference?.value
    if (value && typeof value === 'object' && value.slug) {
      return localePath(locale, value.slug === 'home' ? '/' : `/${value.slug}`)
    }
    return null
  }
  return link.url || null
}

export const newTabProps = (link?: SiteLink | null) =>
  link?.newTab ? { rel: 'noopener noreferrer', target: '_blank' } : {}
