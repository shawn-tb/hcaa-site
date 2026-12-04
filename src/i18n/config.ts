export const locales = ['en', 'zh'] as const
export type Locale = (typeof locales)[number]
export const defaultLocale: Locale = 'en'

export const isLocale = (value: unknown): value is Locale =>
  typeof value === 'string' && (locales as readonly string[]).includes(value)

export const htmlLang: Record<Locale, string> = { en: 'en', zh: 'zh-Hans' }

/** English lives at the site root, Chinese under /zh (matches the old ?lang=zh-hans pages). */
export function localePath(locale: Locale, path: string): string {
  const clean = path.startsWith('/') ? path : `/${path}`
  if (locale === 'en') return clean
  return clean === '/' ? '/zh' : `/zh${clean}`
}

/** Read the locale from a pathname, for client components. */
export function localeFromPath(pathname: string | null | undefined): Locale {
  return pathname === '/zh' || pathname?.startsWith('/zh/') ? 'zh' : 'en'
}

/** Posts keep their WordPress URLs at the root: /my-post and /zh/my-post */
export const postPath = (locale: Locale, slug: string) => localePath(locale, `/${slug}`)
