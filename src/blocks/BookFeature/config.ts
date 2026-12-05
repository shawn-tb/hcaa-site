import type { Block } from 'payload'

export const BookFeature: Block = {
  slug: 'bookFeature',
  interfaceName: 'BookFeatureBlock',
  labels: { singular: 'Book', plural: 'Books' },
  fields: [
    { name: 'cover', type: 'upload', relationTo: 'media' },
    { name: 'body', type: 'textarea', admin: { description: 'Blank lines start new paragraphs.' } },
    { name: 'pdf', label: 'PDF', type: 'upload', relationTo: 'media' },
    { name: 'buttonLabel', type: 'text' },
    { name: 'signoff', type: 'text', admin: { description: 'Optional closing line, e.g. who the note is from.' } },
    {
      name: 'chapters',
      type: 'upload',
      relationTo: 'media',
      hasMany: true,
      admin: { description: 'Chapter title pages, shown in a scrolling strip.' },
    },
  ],
}
