import type { Block } from 'payload'

export const People: Block = {
  slug: 'people',
  interfaceName: 'PeopleBlock',
  labels: { singular: 'People', plural: 'People' },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'heading', type: 'text' },
        {
          name: 'style',
          type: 'select',
          defaultValue: 'portraits',
          required: true,
          options: [
            { label: 'Portraits (photo, role, name)', value: 'portraits' },
            { label: 'Name list (grouped names)', value: 'names' },
            { label: 'Timeline (name and years, newest first)', value: 'timeline' },
          ],
        },
      ],
    },
    { name: 'intro', type: 'textarea' },
    {
      name: 'groups',
      type: 'array',
      minRows: 1,
      admin: { description: 'Use one group with no title if the people need no grouping.' },
      fields: [
        { name: 'title', type: 'text' },
        {
          name: 'people',
          type: 'array',
          minRows: 1,
          fields: [
            {
              type: 'row',
              fields: [
                { name: 'name', type: 'text', required: true },
                { name: 'altName', label: 'Name in the other language', type: 'text' },
              ],
            },
            {
              type: 'row',
              fields: [
                { name: 'role', type: 'text' },
                { name: 'detail', label: 'Years or note', type: 'text' },
              ],
            },
            { name: 'photo', type: 'upload', relationTo: 'media' },
          ],
        },
      ],
    },
  ],
}
