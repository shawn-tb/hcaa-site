import Image from 'next/image'
import React from 'react'

import type { Media, PeopleBlock as Props } from '@/payload-types'

export const PeopleBlock: React.FC<Props> = ({ heading, intro, style, groups }) => {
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
              <ol className="people__timeline">
                {(group.people || []).map((p, i) => (
                  <li className="people__event" key={p.id || i}>
                    <span className="people__years">{p.detail}</span>
                    <span className="people__event-body">
                      <span className="people__name">{p.name}</span>
                      {p.altName && <span className="people__alt">{p.altName}</span>}
                      {p.role && <span className="people__role">{p.role}</span>}
                    </span>
                  </li>
                ))}
              </ol>
            ) : (
              <ul className={kind === 'names' ? 'people__names' : 'people__grid'}>
                {(group.people || []).map((p, i) => {
                  const photo = p.photo && typeof p.photo === 'object' ? (p.photo as Media) : null
                  return (
                    <li className="people__card" key={p.id || i}>
                      {kind === 'portraits' && (
                        <div className="people__photo">
                          {photo?.url ? (
                            <Image alt="" fill sizes="(max-width: 600px) 45vw, 200px" src={photo.url} />
                          ) : (
                            <span aria-hidden="true" className="people__initial">
                              {p.name.trim().charAt(0)}
                            </span>
                          )}
                        </div>
                      )}
                      {p.role && <span className="people__role">{p.role}</span>}
                      <span className="people__name">{p.name}</span>
                      {p.altName && <span className="people__alt">{p.altName}</span>}
                      {p.detail && <span className="people__detail">{p.detail}</span>}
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
