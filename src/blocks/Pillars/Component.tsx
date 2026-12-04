import React from 'react'

import type { PillarsBlock as Props } from '@/payload-types'

export const PillarsBlock: React.FC<Props> = ({ heading, lead, quote, items }) => {
  return (
    <section className="pillars">
      <div className="site-container">
        {quote && (
          <blockquote className="pillars__quote">
            <p>{quote}</p>
          </blockquote>
        )}
        <div className="pillars__grid">
          <header className="pillars__intro">
            <h2 className="pillars__heading">{heading}</h2>
            {lead && <p className="pillars__lead">{lead}</p>}
          </header>
          <ul className="pillars__items">
            {(items || []).map((item, i) => (
              <li className="pillars__item" key={item.id || i}>
                {item.title && <h3 className="pillars__item-title">{item.title}</h3>}
                <p>{item.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
