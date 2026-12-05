import type { Block } from 'payload'

export const ActivityList: Block = {
  slug: 'activityList',
  interfaceName: 'ActivityListBlock',
  labels: { singular: 'Activity list', plural: 'Activity lists' },
  fields: [
    { name: 'intro', type: 'textarea', admin: { description: 'Short introduction above the activities.' } },
    {
      name: 'groups',
      type: 'array',
      minRows: 1,
      admin: { description: 'Each group lists the published posts in its category, A to Z.' },
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'category', type: 'relationship', relationTo: 'categories', required: true },
      ],
    },
    {
      name: 'contact',
      type: 'textarea',
      admin: { description: 'Closing line, e.g. who to email about joining. Email addresses become links.' },
    },
  ],
}
