import type { Block } from 'payload'

export const Pillars: Block = {
  slug: 'pillars',
  interfaceName: 'PillarsBlock',
  labels: { singular: 'Intro and points', plural: 'Intro and points' },
  fields: [
    { name: 'heading', type: 'text', required: true },
    { name: 'lead', type: 'textarea', admin: { description: 'Short introduction shown large beside the points.' } },
    { name: 'quote', type: 'textarea', admin: { description: 'Optional pull-quote shown above the section.' } },
    {
      name: 'items',
      label: 'Points',
      type: 'array',
      minRows: 1,
      maxRows: 8,
      fields: [
        { name: 'title', type: 'text' },
        { name: 'text', type: 'textarea', required: true },
      ],
    },
  ],
}
