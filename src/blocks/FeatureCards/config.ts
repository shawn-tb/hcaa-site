import type { Block } from 'payload'

import { link } from '@/fields/link'

export const FeatureCards: Block = {
  slug: 'featureCards',
  interfaceName: 'FeatureCardsBlock',
  labels: { singular: 'Feature cards', plural: 'Feature cards' },
  fields: [
    {
      name: 'overlapPrevious',
      label: 'Overlap the red band above (as on the old home page)',
      type: 'checkbox',
      defaultValue: true,
    },
    {
      name: 'cards',
      type: 'array',
      minRows: 1,
      maxRows: 4,
      fields: [
        { name: 'image', type: 'upload', relationTo: 'media' },
        { name: 'title', type: 'text', required: true },
        { name: 'text', type: 'textarea' },
        link({ appearances: false, disableLabel: true }),
      ],
    },
  ],
}
