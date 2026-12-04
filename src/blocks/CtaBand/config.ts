import type { Block } from 'payload'

import { link } from '@/fields/link'

export const CtaBand: Block = {
  slug: 'ctaBand',
  interfaceName: 'CtaBandBlock',
  labels: { singular: 'Red call-to-action band', plural: 'Red call-to-action bands' },
  fields: [
    { name: 'heading', type: 'textarea', required: true },
    link({ appearances: false }),
  ],
}
