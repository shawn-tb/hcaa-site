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
  // During prerendering the pathname is the internal one (/en/about), so drop
  // either locale prefix to get the visitor-facing path, then add /zh back.
  const raw = usePathname() || '/'
  const path = raw.replace(/^\/(en|zh)(?=\/|$)/, '') || '/'
  const enPath = path
  const zhPath = path === '/' ? '/zh' : `/zh${path}`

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
