import React from 'react'

import type { Media, MembershipBlock as Props } from '@/payload-types'
import type { Locale } from '@/i18n/config'

const labels = {
  en: {
    types: 'Membership types',
    who: 'Who can join',
    eligible: 'Who qualifies',
    includes: 'Includes',
    yes: 'Included',
    no: 'Not included',
    steps: 'How to apply',
    under18: 'Applying under 18',
    questions: 'Questions about membership?',
    emailUs: (e: string) => `Email ${e}`,
    subject: 'Membership application',
  },
  zh: {
    types: '会籍种类',
    who: '申请资格',
    eligible: '符合资格者',
    includes: '会员权利',
    yes: '有',
    no: '无',
    steps: '申请步骤',
    under18: '未满18岁的申请人',
    questions: '对会籍有疑问？',
    emailUs: (e: string) => `电邮 ${e}`,
    subject: '入会申请',
  },
}

const paras = (s?: string | null) => (s || '').split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean)
const lines = (s?: string | null) => (s || '').split('\n').map((l) => l.replace(/[;；]\s*$/, '').trim()).filter(Boolean)

function fileSize(bytes?: number | null) {
  if (!bytes) return ''
  return bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1048576).toFixed(1)} MB`
}
function fileType(m: Media) {
  const ext = m.filename?.split('.').pop()?.toLowerCase()
  return ext === 'docx' || ext === 'doc' ? 'Word' : ext?.toUpperCase() || ''
}

const Tick = ({ on }: { on: boolean }) =>
  on ? (
    <svg aria-hidden="true" className="membership__mark" height="18" viewBox="0 0 20 20" width="18">
      <path d="M4 10.5l4 4 8-9" fill="none" stroke="currentColor" strokeWidth="2.2" />
    </svg>
  ) : (
    <svg aria-hidden="true" className="membership__mark membership__mark--no" height="18" viewBox="0 0 20 20" width="18">
      <path d="M5 10h10" fill="none" stroke="currentColor" strokeWidth="2" />
    </svg>
  )

export function MembershipBlock(props: Props & { locale: Locale }) {
  const { intro, types, consent, steps, applyUrl, applyLabel, email, emailLabel, notes, locale } = props
  const t = labels[locale]
  const ordered = [...(types || [])].sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)))
  const file = consent?.file && typeof consent.file === 'object' ? consent.file : null
  const applyHref = applyUrl || (email ? `mailto:${email}?subject=${encodeURIComponent(t.subject)}` : null)
  const applyText = applyUrl ? applyLabel : emailLabel

  return (
    <section className="membership">
      <div className="site-container">
        {intro && <p className="membership__intro">{intro}</p>}

        <h2 className="membership__heading">{t.types}</h2>
        <ul className="membership__types">
          {ordered.map((m) => (
            <li className={`membership__type${m.featured ? ' membership__type--featured' : ''}`} key={m.id}>
              <div className="membership__top">
                <h3 className="membership__name">
                  {m.name}
                  {m.otherName && (
                    <span className="membership__other" lang={locale === 'zh' ? 'en' : 'zh-Hans'}>
                      {m.otherName}
                    </span>
                  )}
                </h3>
                {(m.fee || m.feeNote) && (
                  <p className="membership__fee">
                    {m.fee && <span className="membership__price">{m.fee}</span>}
                    {m.feeNote && <span className="membership__fee-note">{m.feeNote}</span>}
                  </p>
                )}
              </div>
              <div className="membership__inc">
                {Boolean(m.points?.length) && (
                  <>
                    <h4 className="membership__label">{t.includes}</h4>
                    <ul className="membership__points">
                      {m.points!.map((p) => (
                        <li className={p.included ? undefined : 'is-no'} key={p.id}>
                          <Tick on={Boolean(p.included)} />
                          <span className="sr-only">{p.included ? t.yes : t.no}: </span>
                          {p.text}
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </div>
              <div className="membership__req">
                <h4 className="membership__label">{t.who}</h4>
                <p className="membership__who">{m.who}</p>
                {m.eligible && (
                  <>
                    <h4 className="membership__label">{t.eligible}</h4>
                    <ul className="membership__eligible">
                      {lines(m.eligible).map((l) => (
                        <li key={l}>{l}</li>
                      ))}
                    </ul>
                  </>
                )}
              </div>
            </li>
          ))}
        </ul>

        <div className="membership__apply">
          {Boolean(steps?.length) && (
            <div className="membership__steps-wrap">
              <h2 className="membership__heading">{t.steps}</h2>
              <ol className="membership__steps">
                {steps!.map((s) => (
                  <li key={s.id}>
                    <h3>{s.title}</h3>
                    {s.text && <p>{s.text}</p>}
                  </li>
                ))}
              </ol>
              {applyHref && applyText && (
                <a className="membership__button" href={applyHref} {...(applyUrl ? { rel: 'noopener' } : {})}>
                  {applyText}
                </a>
              )}
            </div>
          )}

          <aside className="membership__side">
            {(consent?.text || file) && (
              <section className="membership__panel">
                <h3>{t.under18}</h3>
                {consent?.text && <p>{consent.text}</p>}
                {file?.url && (
                  <a className="membership__file" download href={file.url}>
                    <svg aria-hidden="true" height="20" viewBox="0 0 24 24" width="20">
                      <path d="M12 4v11m0 0l-4.5-4.5M12 15l4.5-4.5M5 19h14" fill="none" stroke="currentColor" strokeWidth="2" />
                    </svg>
                    <span>
                      {consent?.fileLabel || file.filename}
                      <span className="membership__file-meta">
                        {[fileType(file), fileSize(file.filesize)].filter(Boolean).join(', ')}
                      </span>
                    </span>
                  </a>
                )}
              </section>
            )}
            {email && (
              <section className="membership__panel">
                <h3>{t.questions}</h3>
                <p>
                  <a href={`mailto:${email}`}>{t.emailUs(email)}</a>
                </p>
              </section>
            )}
          </aside>
        </div>

        {notes && (
          <div className="membership__notes">
            {paras(notes).map((p) => (
              <p key={p.slice(0, 40)}>{p}</p>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
