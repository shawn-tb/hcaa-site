import { getPayload } from 'payload'
import configPromise from '@payload-config'
import Image from 'next/image'
import Link from 'next/link'
import React from 'react'

import type { IssueArchiveBlock as Props, Page, Post } from '@/payload-types'
import { localePath, postPath, type Locale } from '@/i18n/config'
import RichText from '@/components/RichText'
import { IssueCover, fileSize, issueDate, issueLabels, mediaOf } from '@/components/Issue/shared'

/** Every Hua Ling issue, newest first. Issues without a version in this language use the English one. */
export async function findIssues(locale: Locale) {
  const payload = await getPayload({ config: configPromise })
  const res = await payload.find({
    collection: 'posts',
    locale,
    fallbackLocale: 'en',
    depth: 1,
    limit: 300,
    pagination: false,
    sort: '-issue.number',
    where: { and: [{ 'issue.number': { exists: true } }, { _status: { equals: 'published' } }] },
  })
  return res.docs.filter((d) => d.issue?.number)
}

const decade = (iso?: string | null) => (iso ? `${Math.floor(new Date(iso).getFullYear() / 10) * 10}s` : '')
const decadeLabel = (d: string, locale: Locale) => (locale === 'zh' ? `${d.replace('s', '')}年代` : d)

export async function IssueArchiveBlock({ intro, story, related, locale }: Props & { locale: Locale }) {
  const t = issueLabels[locale]
  const issues = await findIssues(locale)
  const [latest, ...rest] = issues
  if (!latest) return null
  const latestPdf = mediaOf(latest.issue?.pdf)
  const storyPost = typeof story === 'object' ? (story as Post | null) : null

  // Group the rest by decade of publication
  const groups: { key: string; items: Post[] }[] = []
  for (const p of rest) {
    const key = decade(p.publishedAt)
    const g = groups.at(-1)
    if (g && g.key === key) g.items.push(p)
    else groups.push({ key, items: [p] })
  }

  return (
    <section className="issues">
      <div className="site-container">
        {(intro || storyPost) && (
          <div className="issues__head">
            {intro && <p className="issues__intro">{intro}</p>}
            {storyPost?.slug && (
              <Link className="issues__story" href={postPath(locale, storyPost.slug)}>
                {t.story}: {storyPost.title}
              </Link>
            )}
          </div>
        )}

        <article className="issues__latest">
          <Link className="issues__latest-cover" href={postPath(locale, latest.slug || '')} tabIndex={-1} aria-hidden="true">
            <IssueCover image={mediaOf(latest.issue?.cover)} n={latest.issue!.number!} sizes="(max-width: 760px) 70vw, 320px" />
          </Link>
          <div className="issues__latest-body">
            <p className="issues__kicker">{t.latest}</p>
            <h2 className="issues__latest-title">
              <Link href={postPath(locale, latest.slug || '')}>{t.name(latest.issue!.number!)}</Link>
            </h2>
            <p className="issues__date">{issueDate(locale, latest.publishedAt)}</p>
            {latest.content && (
              <div className="issues__highlights">
                <RichText data={latest.content} enableGutter={false} enableProse={false} />
              </div>
            )}
            <div className="issues__actions">
              {latestPdf?.url && (
                <a className="issues__read" href={latestPdf.url} rel="noopener" target="_blank">
                  {t.readN(latest.issue!.number!)}
                  {latestPdf.filesize ? <span className="issues__size"> (PDF, {fileSize(latestPdf.filesize)})</span> : null}
                </a>
              )}
            </div>
          </div>
        </article>

        <h2 className="activities__group-title">
          {t.all}
          <span className="activities__count">{issues.length}</span>
        </h2>
        {groups.map((g) => (
          <div className="issues__decade" key={g.key}>
            <h3 className="issues__decade-title">{decadeLabel(g.key, locale)}</h3>
            <ol className="issues__grid" reversed>
              {g.items.map((p) => (
                <li key={p.id}>
                  <Link className="issues__tile" href={postPath(locale, p.slug || '')}>
                    <IssueCover image={mediaOf(p.issue?.cover)} n={p.issue!.number!} sizes="(max-width: 760px) 45vw, 170px" />
                    <span className="issues__tile-number">{t.short(p.issue!.number!)}</span>
                    <span className="issues__tile-date">{issueDate(locale, p.publishedAt)}</span>
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        ))}

        {related && related.length > 0 && (
          <div className="issues__related">
            <h2 className="activities__group-title">{t.also}</h2>
            <ul className="issues__related-list">
              {related.map((r) => {
                const page = typeof r.page === 'object' ? (r.page as Page) : null
                const image = mediaOf(r.image)
                const href = page?.slug ? localePath(locale, `/${page.slug}`) : '#'
                return (
                  <li key={r.id || r.title}>
                    <Link className="issues__related-card" href={href}>
                      {image?.url && (
                        <span className="issues__related-image">
                          <Image alt="" fill sizes="200px" src={image.url} />
                        </span>
                      )}
                      <span className="issues__related-body">
                        <span className="issues__related-title">{r.title}</span>
                        {r.text && <span className="issues__related-text">{r.text}</span>}
                        <span className="issues__related-open">{t.open}</span>
                      </span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>
        )}
      </div>
    </section>
  )
}
