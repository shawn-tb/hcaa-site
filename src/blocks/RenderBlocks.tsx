import React, { Fragment } from 'react'

import type { Page } from '@/payload-types'
import type { Locale } from '@/i18n/config'

import { ArchiveBlock } from '@/blocks/ArchiveBlock/Component'
import { CallToActionBlock } from '@/blocks/CallToAction/Component'
import { ContentBlock } from '@/blocks/Content/Component'
import { FormBlock } from '@/blocks/Form/Component'
import { MediaBlock } from '@/blocks/MediaBlock/Component'
import { HeroBannerBlock } from '@/blocks/HeroBanner/Component'
import { CtaBandBlock } from '@/blocks/CtaBand/Component'
import { FeatureCardsBlock } from '@/blocks/FeatureCards/Component'
import { LatestNewsBlock } from '@/blocks/LatestNews/Component'
import { PillarsBlock } from '@/blocks/Pillars/Component'
import { PeopleBlock } from '@/blocks/People/Component'
import { ActivityListBlock } from '@/blocks/ActivityList/Component'
import { ContactBlock } from '@/blocks/Contact/Component'
import { IssueArchiveBlock } from '@/blocks/IssueArchive/Component'
import { BookFeatureBlock } from '@/blocks/BookFeature/Component'
import { AlbumIndexBlock } from '@/blocks/AlbumIndex/Component'
import { MembershipBlock } from '@/blocks/Membership/Component'

const blockComponents = {
  archive: ArchiveBlock,
  content: ContentBlock,
  cta: CallToActionBlock,
  formBlock: FormBlock,
  mediaBlock: MediaBlock,
  heroBanner: HeroBannerBlock,
  ctaBand: CtaBandBlock,
  featureCards: FeatureCardsBlock,
  latestNews: LatestNewsBlock,
  pillars: PillarsBlock,
  people: PeopleBlock,
  activityList: ActivityListBlock,
  contact: ContactBlock,
  issueArchive: IssueArchiveBlock,
  bookFeature: BookFeatureBlock,
  albumIndex: AlbumIndexBlock,
  membership: MembershipBlock,
}

// Full-width blocks draw their own sections; the rest sit in the page's content column
export const fullWidth = new Set<string>(['heroBanner', 'ctaBand', 'featureCards', 'latestNews', 'pillars', 'people', 'activityList', 'contact', 'issueArchive', 'bookFeature', 'albumIndex', 'membership'])

export const RenderBlocks: React.FC<{
  blocks: Page['layout'][0][]
  locale: Locale
}> = ({ blocks, locale }) => {
  if (!blocks?.length) return null
  return (
    <Fragment>
      {blocks.map((block, index) => {
        const { blockType } = block
        if (!blockType || !(blockType in blockComponents)) return null
        const Block = blockComponents[blockType as keyof typeof blockComponents]
        if (fullWidth.has(blockType)) {
          // @ts-expect-error each block receives its own props plus locale
          return <Block key={index} {...block} locale={locale} />
        }
        return (
          <div className="page-block" key={index}>
            {/* @ts-expect-error there may be some mismatch between the expected types here */}
            <Block {...block} disableInnerContainer locale={locale} />
          </div>
        )
      })}
    </Fragment>
  )
}
