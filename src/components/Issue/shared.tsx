import Image from 'next/image'
import React from 'react'

import type { Media } from '@/payload-types'
import type { Locale } from '@/i18n/config'

export const issueLabels = {
  en: {
    name: (n: number) => `Hua Ling, Issue ${n}`,
    short: (n: number) => `Issue ${n}`,
    latest: 'Latest issue',
    all: 'All issues',
    read: 'Read the PDF',
    readN: (n: number) => `Read issue ${n}`,
    details: 'About this issue',
    publications: 'Publications',
    older: 'Older issue',
    newer: 'Newer issue',
    also: 'Also published',
    open: 'Open',
    story: 'The story of Hua Ling',
  },
  zh: {
    name: (n: number) => `《华岭》第${n}期`,
    short: (n: number) => `第${n}期`,
    latest: '最新一期',
    all: '历期《华岭》',
    read: '阅读电子版',
    readN: (n: number) => `阅读第${n}期`,
    details: '本期内容',
    publications: '刊物',
    older: '上一期',
    newer: '下一期',
    also: '其他刊物',
    open: '查看',
    story: '《华岭》的故事',
  },
}

export function issueDate(locale: Locale, iso?: string | null) {
  if (!iso) return ''
  return new Intl.DateTimeFormat(locale === 'zh' ? 'zh-CN' : 'en-SG', {
    year: 'numeric',
    month: 'long',
    timeZone: 'Asia/Singapore',
  }).format(new Date(iso))
}

export function fileSize(bytes?: number | null) {
  if (!bytes) return ''
  return bytes >= 1e6 ? `${Math.round(bytes / 1e6)} MB` : `${Math.max(1, Math.round(bytes / 1e3))} KB`
}

/** A cover image, or a typeset stand-in for issues whose cover wasn't kept */
export function IssueCover({ image, n, sizes }: { image?: Media | null; n: number; sizes: string }) {
  return (
    <span className={image?.url ? 'issue-cover' : 'issue-cover issue-cover--blank'}>
      {image?.url ? (
        <Image alt="" fill sizes={sizes} src={image.url} />
      ) : (
        <span aria-hidden="true" className="issue-cover__mark">
          <span className="issue-cover__name" lang="zh-Hans">
            华岭
          </span>
          <span className="issue-cover__number">{n}</span>
        </span>
      )}
    </span>
  )
}

export const mediaOf = (m: unknown) => (m && typeof m === 'object' ? (m as Media) : null)
