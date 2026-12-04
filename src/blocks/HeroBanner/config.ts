import type { Block } from 'payload'

export const HeroBanner: Block = {
  slug: 'heroBanner',
  interfaceName: 'HeroBannerBlock',
  labels: { singular: 'Hero banner', plural: 'Hero banners' },
  fields: [
    { name: 'image', type: 'upload', relationTo: 'media', required: true },
    { name: 'heading', type: 'text', admin: { description: 'Large title over the photo. Leave empty for a photo only.' } },
    { name: 'tagline', type: 'text', admin: { description: 'Short line above the title, such as the motto.' } },
    {
      name: 'sideText',
      label: 'Vertical text',
      type: 'text',
      admin: { description: 'Set vertically on a red strip at the right edge, such as 华中校友会.' },
    },
    {
      name: 'height',
      type: 'select',
      defaultValue: 'large',
      options: [
        { label: 'Large (as on the old home page)', value: 'large' },
        { label: 'Medium', value: 'medium' },
        { label: 'Small', value: 'small' },
      ],
    },
    {
      name: 'focus',
      label: 'Keep this part of the photo in view',
      type: 'select',
      defaultValue: 'top',
      options: [
        { label: 'Top', value: 'top' },
        { label: 'Centre', value: 'center' },
        { label: 'Bottom', value: 'bottom' },
      ],
    },
  ],
}
