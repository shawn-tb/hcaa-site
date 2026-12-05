import Link from 'next/link'
import React from 'react'

import type { Post } from '@/payload-types'
import { localePath, postPath, type Locale } from '@/i18n/config'
import RichText from '@/components/RichText'
import { TitleBar } from '@/components/site/TitleBar'
import { findIssues } from '@/blocks/IssueArchive/Component'
import { IssueCover, fileSize, issueDate, issueLabels, mediaOf } from './shared'

export const isIssue = (post: Post) => Boolean(post.issue?.number)

export async function IssueView({ post, locale }: { post: Post; locale: Locale }) {
  const t = issueLabels[locale]
  const n = post.issue!.number!
  const pdf = mediaOf(post.issue?.pdf)
  const issues = await findIssues(locale)
  const older = issues.find((p) => p.issue?.number === n - 1)
  const newer = issues.find((p) => p.issue?.number === n + 1)

  return (
    <article className="issue" lang={locale === 'zh' ? 'zh-Hans' : 'en'}>
      <TitleBar
        crumbs={[{ label: t.publications, href: localePath(locale, '/publications') }]}
        locale={locale}
        title={t.name(n)}
      />
      <div className="site-container issue__layout">
        <div className="issue__cover">
          <IssueCover image={mediaOf(post.issue?.cover)} n={n} sizes="(max-width: 760px) 70vw, 340px" />
        </div>
        <div className="issue__body">
          <p className="issues__date">{issueDate(locale, post.publishedAt)}</p>
          {post.content && (
            <div className="issues__highlights">
              <RichText data={post.content} enableGutter={false} enableProse={false} />
            </div>
          )}
          {pdf?.url && (
            <a className="issues__read" href={pdf.url} rel="noopener" target="_blank">
              {t.read}
              {pdf.filesize ? <span className="issues__size"> ({fileSize(pdf.filesize)})</span> : null}
            </a>
          )}
        </div>
      </div>
      {(older || newer) && (
        <nav aria-label={t.all} className="site-container issue__pager">
          {older?.slug ? (
            <Link className="issue__pager-link" href={postPath(locale, older.slug)} rel="prev">
              <span className="issue__pager-label">{t.older}</span>
              <span className="issue__pager-title">{t.name(n - 1)}</span>
            </Link>
          ) : (
            <span />
          )}
          {newer?.slug && (
            <Link className="issue__pager-link issue__pager-link--next" href={postPath(locale, newer.slug)} rel="next">
              <span className="issue__pager-label">{t.newer}</span>
              <span className="issue__pager-title">{t.name(n + 1)}</span>
            </Link>
          )}
        </nav>
      )}
    </article>
  )
}
