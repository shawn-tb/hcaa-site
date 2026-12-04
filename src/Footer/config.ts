import type { GlobalConfig } from 'payload'

import { link } from '@/fields/link'
import { revalidateFooter } from './hooks/revalidateFooter'

export const Footer: GlobalConfig = {
  slug: 'footer',
  access: {
    read: () => true,
  },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'addressTitle', type: 'text', localized: true, defaultValue: 'Address' },
        { name: 'linksTitle', type: 'text', localized: true, defaultValue: 'Other Links' },
        { name: 'newsTitle', type: 'text', localized: true, defaultValue: 'Latest News' },
      ],
    },
    {
      name: 'address',
      type: 'textarea',
      localized: true,
      defaultValue: '681 Bukit Timah Road #02-01\nSingapore 269782',
    },
    {
      name: 'navItems',
      label: 'Other links',
      type: 'array',
      localized: true,
      fields: [link({ appearances: false })],
      maxRows: 10,
      admin: {
        initCollapsed: true,
        components: {
          RowLabel: '@/Footer/RowLabel#RowLabel',
        },
      },
    },
    {
      name: 'copyright',
      type: 'text',
      localized: true,
      defaultValue: '© Copyright - Hwa Chong Alumni Association',
    },
  ],
  hooks: {
    afterChange: [revalidateFooter],
  },
}
