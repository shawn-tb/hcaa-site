'use client'

import React from 'react'

import type { Header as HeaderType } from '@/payload-types'

import { CMSLink } from '@/components/Link'
import Link from 'next/link'
import { SearchIcon } from 'lucide-react'
import { localePath, type Locale } from '@/i18n/config'

export const HeaderNav: React.FC<{ data: HeaderType; locale: Locale }> = ({ data, locale }) => {
  const navItems = data?.navItems || []

  return (
    <nav className="flex gap-3 items-center">
      {navItems.map(({ link }, i) => {
        return <CMSLink key={i} {...link} appearance="link" />
      })}
      <Link href={localePath(locale, '/search')}>
        <span className="sr-only">{locale === 'zh' ? '搜索' : 'Search'}</span>
        <SearchIcon className="w-5 text-primary" />
      </Link>
    </nav>
  )
}
