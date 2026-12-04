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
  const enPath = locale === 'zh' ? pathname.replace(/^\/zh(?=\/|$)/, '') || '/' : pathname
  const zhPath = locale === 'zh' ? pathname : pathname === '/' ? '/zh' : `/zh${pathname}`

  return (
    <ul aria-label="Language / 语言" className="site-lang">
      <li>
        <Link aria-current={locale === 'en' ? 'true' : undefined} href={enPath} hrefLang="en" lang="en" title="English">
          EN
        </Link>
      </li>
      <li>
        <Link aria-current={locale === 'zh' ? 'true' : undefined} href={zhPath} hrefLang="zh-Hans" lang="zh-Hans" title="简体中文">
          中文
        </Link>
      </li>
    </ul>
  )
}
