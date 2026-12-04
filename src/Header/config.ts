import type { GlobalConfig } from 'payload'

import { link } from '@/fields/link'
import { revalidateHeader } from './hooks/revalidateHeader'

export const Header: GlobalConfig = {
  slug: 'header',
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'navItems',
      label: 'Main menu',
      type: 'array',
      // Each language has its own menu (labels and links differ)
      localized: true,
      fields: [
        link({ appearances: false }),
        {
          name: 'subItems',
          label: 'Dropdown items',
          type: 'array',
          fields: [link({ appearances: false })],
          admin: { initCollapsed: true },
        },
      ],
      maxRows: 12,
      admin: {
        initCollapsed: true,
        components: {
          RowLabel: '@/Header/RowLabel#RowLabel',
        },
      },
    },
  ],
  hooks: {
    afterChange: [revalidateHeader],
  },
}
