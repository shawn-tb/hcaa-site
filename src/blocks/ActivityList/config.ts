import type { Block } from 'payload'

import { ACTIVITY_TYPES } from '@/collections/Activities'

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
      admin: { description: 'Each group lists the published activities of its type, A to Z.' },
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'type', type: 'select', options: [...ACTIVITY_TYPES], required: true },
      ],
    },
    {
      name: 'contact',
      type: 'textarea',
      admin: { description: 'Closing line, e.g. who to email about joining. Email addresses become links.' },
    },
  ],
}
