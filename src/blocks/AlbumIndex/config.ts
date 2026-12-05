import type { Block } from 'payload'

export const AlbumIndex: Block = {
  slug: 'albumIndex',
  interfaceName: 'AlbumIndexBlock',
  labels: { singular: 'Photo albums', plural: 'Photo albums' },
  fields: [
    {
      name: 'intro',
      type: 'textarea',
      admin: { description: 'Lists every post that has photos in its Photo album, newest first, grouped by year.' },
    },
  ],
}
