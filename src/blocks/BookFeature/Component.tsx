import Image from 'next/image'
import React from 'react'

import type { BookFeatureBlock as Props } from '@/payload-types'
import type { Locale } from '@/i18n/config'
import { fileSize, mediaOf } from '@/components/Issue/shared'

const labels = {
  en: { download: 'Download the book', inside: 'Inside the book', pdf: 'PDF' },
  zh: { download: '下载电子版', inside: '书中篇章', pdf: 'PDF' },
}

export function BookFeatureBlock({ cover, body, pdf, buttonLabel, signoff, chapters, locale }: Props & { locale: Locale }) {
  const t = labels[locale]
  const coverImg = mediaOf(cover)
  const file = mediaOf(pdf)
  const pages = (chapters || []).map(mediaOf).filter((m) => m?.url)
  return (
    <section className="book">
      <div className="site-container book__layout">
        {coverImg?.url && (
          <div className="book__cover">
            <Image
              alt={coverImg.alt || ''}
              height={coverImg.height || 1600}
              sizes="(max-width: 760px) 70vw, 380px"
              src={coverImg.url}
              width={coverImg.width || 1200}
            />
          </div>
        )}
        <div className="book__body">
          {(body || '')
            .split(/\n\s*\n/)
            .filter(Boolean)
            .map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          {signoff && <p className="book__signoff">{signoff}</p>}
          {file?.url && (
            <a className="book__download" href={file.url} rel="noopener" target="_blank">
              {buttonLabel || t.download}
              <span className="book__size">
                {t.pdf}
                {file.filesize ? `, ${fileSize(file.filesize)}` : ''}
              </span>
            </a>
          )}
        </div>
      </div>
      {pages.length > 0 && (
        <div className="site-container book__inside">
          <h2 className="activities__group-title">{t.inside}</h2>
          <ul className="book__chapters" tabIndex={0} aria-label={t.inside}>
            {pages.map((m) => (
              <li key={m!.id}>
                <a href={m!.url!} rel="noopener" target="_blank">
                  <Image
                    alt={m!.alt || ''}
                    height={m!.height || 700}
                    sizes="400px"
                    src={m!.url!}
                    width={m!.width || 1000}
                  />
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}
