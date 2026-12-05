import Image from 'next/image'
import React from 'react'

import type { Media, PeopleBlock as Props } from '@/payload-types'

type Person = NonNullable<NonNullable<Props['groups']>[number]['people']>[number]

const labels = {
  en: { open: 'Read profile', close: 'Close', past: 'Past presidents', unknown: 'Not recorded' },
  zh: { open: '阅读简介', close: '关闭', past: '历任会长', unknown: '未详' },
}

const photoOf = (p: Person) => (p.photo && typeof p.photo === 'object' ? (p.photo as Media) : null)

/** Card face shared by the plain card and the profile button */
function CardFace({ person, kind }: { person: Person; kind: string }) {
  const photo = photoOf(person)
  return (
    <>
      {kind === 'portraits' && (
        <span className="people__photo">
          {photo?.url ? (
            <Image alt="" fill sizes="(max-width: 600px) 45vw, 200px" src={photo.url} />
          ) : (
            <span aria-hidden="true" className="people__initial">
              {person.name.trim().charAt(0)}
            </span>
          )}
        </span>
      )}
      {person.role && <span className="people__role">{person.role}</span>}
      <span className="people__name">{person.name}</span>
      {person.altName && <span className="people__alt">{person.altName}</span>}
      {person.detail && <span className="people__detail">{person.detail}</span>}
    </>
  )
}

/**
 * Roll of office holders, newest first: the current holder leads with a
 * portrait, everyone before them follows in a grid.
 */
function Roll({ people, locale }: { people: Person[]; locale: 'en' | 'zh' }) {
  const [lead, ...past] = people
  if (!lead) return null
  const photo = photoOf(lead)
  return (
    <>
      <div className={photo?.url ? 'people__lead' : 'people__lead people__lead--plain'}>
        {photo?.url && (
          <div className="people__lead-photo">
            <Image alt="" fill sizes="(max-width: 700px) 60vw, 300px" src={photo.url} />
          </div>
        )}
        <div className="people__lead-body">
          {lead.detail && <p className="people__years">{lead.detail}</p>}
          <p className="people__name">{lead.name}</p>
          {lead.altName && <p className="people__alt">{lead.altName}</p>}
          {lead.role && <p className="people__role">{lead.role}</p>}
        </div>
      </div>
      {past.length > 0 && (
        <>
          <h2 className="people__group-title">{labels[locale].past}</h2>
          <ol className="people__roll">
            {past.map((p, i) => (
              <li className={p.name === labels[locale].unknown ? 'people__term people__term--unknown' : 'people__term'} key={p.id || i}>
                <span className="people__years">{p.detail}</span>
                <span className="people__name">{p.name}</span>
                {p.altName && <span className="people__alt">{p.altName}</span>}
              </li>
            ))}
          </ol>
        </>
      )}
    </>
  )
}

/**
 * A profile panel using the native popover attribute: opens from the card's
 * button, closes on Esc, a click outside or the close button, with no script.
 */
function Profile({ id, person, locale }: { id: string; person: Person; locale: 'en' | 'zh' }) {
  const photo = photoOf(person)
  const schools = (person.schools || '').split('\n').map((s) => s.trim()).filter(Boolean)
  const paragraphs = (person.bio || '').split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean)
  return (
    <div aria-labelledby={`${id}-name`} className="profile" id={id} popover="auto" role="dialog">
      <button className="profile__close" popoverTarget={id} popoverTargetAction="hide" type="button">
        <span aria-hidden="true">×</span>
        <span className="sr-only">{labels[locale].close}</span>
      </button>
      <div className="profile__inner">
        {photo?.url && (
          <div className="profile__photo">
            <Image alt="" fill sizes="(max-width: 700px) 40vw, 320px" src={photo.url} />
          </div>
        )}
        <div className="profile__body">
          {person.role && <p className="profile__role">{person.role}</p>}
          <h3 className="profile__name" id={`${id}-name`}>
            {person.name}
          </h3>
          {person.altName && <p className="profile__alt">{person.altName}</p>}
          {schools.length > 0 && (
            <ul className="profile__schools">
              {schools.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          )}
          <div className="profile__bio">
            {paragraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export const PeopleBlock: React.FC<Props & { locale?: 'en' | 'zh' }> = ({ id: blockId, heading, intro, style, groups, locale = 'en' }) => {
  const kind = style || 'portraits'
  return (
    <section className={`people people--${kind}`}>
      <div className="site-container">
        {(heading || intro) && (
          <header className="people__head">
            {heading && <h2 className="people__heading">{heading}</h2>}
            {intro && <p className="people__intro">{intro}</p>}
          </header>
        )}
        {(groups || []).map((group, g) => (
          <div className="people__group" key={group.id || g}>
            {group.title && <h3 className="people__group-title">{group.title}</h3>}
            {kind === 'timeline' ? (
              <Roll locale={locale} people={group.people || []} />
            ) : (
              <ul className={kind === 'names' ? 'people__names' : 'people__grid'}>
                {(group.people || []).map((p, i) => {
                  const profileId = `profile-${blockId || 'b'}-${g}-${i}`
                  return (
                    <li className="people__card" key={p.id || i}>
                      {p.bio ? (
                        <>
                          <button className="people__open" popoverTarget={profileId} type="button">
                            <CardFace kind={kind} person={p} />
                            <span className="people__more">{labels[locale].open}</span>
                          </button>
                          <Profile id={profileId} locale={locale} person={p} />
                        </>
                      ) : (
                        <CardFace kind={kind} person={p} />
                      )}
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        ))}
      </div>
    </section>
  )
}
