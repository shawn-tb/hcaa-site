import type { Block } from 'payload'

export const IssueArchive: Block = {
  slug: 'issueArchive',
  interfaceName: 'IssueArchiveBlock',
  labels: { singular: 'Hua Ling archive', plural: 'Hua Ling archives' },
  fields: [
    {
      name: 'intro',
      type: 'textarea',
      admin: { description: 'Lists every post that has a Hua Ling issue number, newest first.' },
    },
    {
      name: 'story',
      type: 'relationship',
      relationTo: 'posts',
      admin: { description: 'Optional article about the newsletter, linked under the introduction.' },
    },
    {
      name: 'related',
      label: 'Other publications',
      type: 'array',
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'text', type: 'textarea' },
        { name: 'image', type: 'upload', relationTo: 'media' },
        { name: 'page', type: 'relationship', relationTo: 'pages', required: true },
      ],
    },
  ],
}
