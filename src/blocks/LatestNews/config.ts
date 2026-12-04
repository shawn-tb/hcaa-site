import type { Block } from 'payload'

export const LatestNews: Block = {
  slug: 'latestNews',
  interfaceName: 'LatestNewsBlock',
  labels: { singular: 'Latest news', plural: 'Latest news' },
  fields: [
    { name: 'heading', type: 'text', defaultValue: 'Latest News' },
    {
      name: 'count',
      label: 'Number of posts',
      type: 'number',
      defaultValue: 5,
      min: 2,
      max: 9,
    },
  ],
}
