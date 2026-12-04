'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import React from 'react'

import type { Locale } from '@/i18n/config'

/**
 * Links to the same path in the other language. When the slug differs between
 * languages, the [slug] route redirects to the translated URL.
 */
export function LanguageSwitcher({ locale }: { locale: Locale }) {
  const pathname = usePathname() || '/'
  const href =
    locale === 'zh'
      ? pathname.replace(/^\/zh(?=\/|$)/, '') || '/'
      : pathname === '/'
        ? '/zh'
        : `/zh${pathname}`

  return (
    <Link
      className="text-sm font-medium underline-offset-4 hover:underline"
      href={href}
      hrefLang={locale === 'zh' ? 'en' : 'zh-Hans'}
      lang={locale === 'zh' ? 'en' : 'zh-Hans'}
    >
      {locale === 'zh' ? 'English' : '中文'}
    </Link>
  )
}
