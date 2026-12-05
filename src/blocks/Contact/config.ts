import type { Block } from 'payload'

export const Contact: Block = {
  slug: 'contact',
  interfaceName: 'ContactBlock',
  labels: { singular: 'Contact details', plural: 'Contact details' },
  fields: [
    { name: 'intro', type: 'textarea' },
    {
      name: 'channels',
      type: 'array',
      admin: { description: 'Ways to reach the secretariat. Each becomes a link.' },
      fields: [
        {
          name: 'kind',
          type: 'select',
          required: true,
          options: [
            { label: 'Email', value: 'email' },
            { label: 'Phone', value: 'phone' },
            { label: 'WhatsApp or SMS', value: 'whatsapp' },
          ],
        },
        { name: 'label', type: 'text', required: true },
        { name: 'value', type: 'text', required: true, admin: { description: 'Email address or phone number' } },
      ],
    },
    { name: 'address', type: 'textarea' },
    { name: 'mapQuery', type: 'text', admin: { description: 'What to search for on the map, e.g. the street address.' } },
    {
      name: 'hours',
      type: 'array',
      fields: [
        { name: 'days', type: 'text', required: true },
        { name: 'time', type: 'text', required: true },
      ],
    },
  ],
}
