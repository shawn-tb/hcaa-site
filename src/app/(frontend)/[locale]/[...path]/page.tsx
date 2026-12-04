import { notFound } from 'next/navigation'

import { PayloadRedirects } from '@/components/PayloadRedirects'
import { isLocale, localePath } from '@/i18n/config'

/**
 * Multi-segment URLs only exist as old WordPress paths (/about/advisors,
 * /2019/03/some-post). Look them up in Redirects, otherwise 404.
 */
export default async function CatchAll({ params }: { params: Promise<{ locale: string; path: string[] }> }) {
  const { locale, path } = await params
  if (!isLocale(locale)) notFound()
  const url = localePath(locale, '/' + path.map((p) => decodeURIComponent(p)).join('/'))
  return <PayloadRedirects url={url} />
}
