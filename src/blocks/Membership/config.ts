import type { Block } from 'payload'

export const Membership: Block = {
  slug: 'membership',
  interfaceName: 'MembershipBlock',
  labels: { singular: 'Membership guide', plural: 'Membership guides' },
  fields: [
    { name: 'intro', type: 'textarea' },
    {
      name: 'types',
      type: 'array',
      labels: { singular: 'Membership type', plural: 'Membership types' },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'name', type: 'text', required: true },
            { name: 'otherName', type: 'text', admin: { description: 'The name in the other language' } },
          ],
        },
        { name: 'featured', type: 'checkbox', admin: { description: 'Show this type first and highlighted' } },
        { name: 'who', type: 'textarea', required: true, admin: { description: 'Who can join' } },
        {
          name: 'eligible',
          type: 'textarea',
          admin: { description: 'Optional list of who qualifies, one per line' },
        },
        {
          type: 'row',
          fields: [
            { name: 'fee', type: 'text', admin: { description: 'e.g. $120' } },
            { name: 'feeNote', type: 'text', admin: { description: 'e.g. one-time, or what the fee covers' } },
          ],
        },
        {
          name: 'points',
          type: 'array',
          admin: { description: 'What this membership includes. Untick for things it does not include.' },
          fields: [
            {
              type: 'row',
              fields: [
                { name: 'text', type: 'text', required: true },
                { name: 'included', type: 'checkbox', defaultValue: true },
              ],
            },
          ],
        },
      ],
    },
    {
      name: 'consent',
      type: 'group',
      label: 'Applicants under 18',
      fields: [
        { name: 'text', type: 'textarea' },
        { name: 'file', type: 'upload', relationTo: 'media' },
        { name: 'fileLabel', type: 'text' },
      ],
    },
    {
      name: 'steps',
      type: 'array',
      labels: { singular: 'Step', plural: 'How to apply' },
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'text', type: 'textarea' },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'applyUrl',
          type: 'text',
          admin: { description: 'Link to the membership portal. Leave empty to ask people to apply by email.' },
        },
        { name: 'applyLabel', type: 'text', admin: { description: 'Button text when the portal link is set' } },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'email', type: 'email', admin: { description: 'For questions, and for applying when no portal link is set' } },
        { name: 'emailLabel', type: 'text', admin: { description: 'Button text for applying by email' } },
      ],
    },
    { name: 'notes', type: 'textarea', admin: { description: 'Small print. Separate paragraphs with a blank line.' } },
  ],
}
