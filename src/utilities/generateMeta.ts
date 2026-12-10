import type { Metadata } from 'next'

import type { Activity, Media, Page, Post, Config } from '../payload-types'

import { localePath, type Locale } from '@/i18n/config'
import { mergeOpenGraph } from './mergeOpenGraph'
import { getServerSideURL } from './getURL'

export const SITE_NAME = 'Hwa Chong Alumni Association'

const getImageURL = (image?: Media | Config['db']['defaultIDType'] | null) => {
  const serverUrl = getServerSideURL()

  let url = serverUrl + '/website-template-OG.webp'

  if (image && typeof image === 'object' && 'url' in image) {
    const ogUrl = image.sizes?.og?.url
    const src = ogUrl || image.url || ''
    url = src.startsWith('http') ? src : serverUrl + src
  }

  return url
}

export const generateMeta = async (args: {
  doc: Partial<Page> | Partial<Post> | Partial<Activity> | null
  locale?: Locale
  path?: string
}): Promise<Metadata> => {
  const { doc, locale = 'en', path = '/' } = args

  const ogImage = getImageURL(doc?.meta?.image)
  const baseTitle = doc?.meta?.title || doc?.title
  const title = baseTitle ? `${baseTitle} | ${SITE_NAME}` : SITE_NAME
  const canonical = localePath(locale, path)

  return {
    description: doc?.meta?.description,
    alternates: { canonical },
    openGraph: mergeOpenGraph({
      description: doc?.meta?.description || '',
      images: ogImage ? [{ url: ogImage }] : undefined,
      locale: locale === 'zh' ? 'zh_CN' : 'en_SG',
      title,
      url: canonical,
    }),
    title,
  }
}
