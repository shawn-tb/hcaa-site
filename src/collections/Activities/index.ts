import type { CollectionConfig } from 'payload'

import {
  FixedToolbarFeature,
  HeadingFeature,
  InlineToolbarFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'
import {
  MetaDescriptionField,
  MetaImageField,
  MetaTitleField,
  OverviewField,
  PreviewField,
} from '@payloadcms/plugin-seo/fields'
import { slugField } from 'payload'

import { authenticated } from '../../access/authenticated'
import { authenticatedOrPublished } from '../../access/authenticatedOrPublished'
import { generatePreviewPath } from '../../utilities/generatePreviewPath'
import { unicodeSlugify } from '@/utilities/unicodeSlugify'
import { revalidateActivity, revalidateActivityDelete } from './hooks/revalidateActivity'

export const ACTIVITY_TYPES = [
  { label: 'Sports', value: 'sports' },
  { label: 'Arts and culture', value: 'arts' },
] as const

/** The regular activities (badminton, choir, calligraphy...) listed on the Activities page */
export const Activities: CollectionConfig<'activities'> = {
  slug: 'activities',
  labels: { singular: 'Activity', plural: 'Activities' },
  access: {
    create: authenticated,
    delete: authenticated,
    read: authenticatedOrPublished,
    update: authenticated,
  },
  defaultPopulate: {
    title: true,
    slug: true,
    type: true,
    heroImage: true,
    schedule: true,
    venue: true,
  },
  admin: {
    defaultColumns: ['title', 'type', 'venue', 'updatedAt'],
    description:
      'Regular activities and interest groups. Each one appears on the Activities page under Sports or Arts and culture, A to Z.',
    livePreview: {
      url: ({ data, req }) => generatePreviewPath({ slug: data?.slug, collection: 'activities', req }),
    },
    preview: (data, { req }) => generatePreviewPath({ slug: data?.slug as string, collection: 'activities', req }),
    useAsTitle: 'title',
  },
  fields: [
    { name: 'title', type: 'text', required: true, localized: true },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Details',
          fields: [
            {
              name: 'heroImage',
              label: 'Photo',
              type: 'upload',
              relationTo: 'media',
              admin: { description: 'Shown on the activity card and at the top of the activity page. Landscape works best.' },
            },
            {
              name: 'schedule',
              type: 'textarea',
              localized: true,
              admin: {
                description:
                  'One session per line, e.g. "Every Tuesday: 7:30 PM – 9:30 PM". Leave empty to show "Contact us for details".',
              },
            },
            { name: 'venue', type: 'text', localized: true },
            {
              name: 'contactEmail',
              type: 'email',
              localized: true,
              admin: {
                description: 'Only if someone other than admin@hcalumni.sg takes enquiries, e.g. a partner club.',
              },
            },
            {
              name: 'content',
              label: 'Description',
              type: 'richText',
              localized: true,
              editor: lexicalEditor({
                features: ({ rootFeatures }) => [
                  ...rootFeatures,
                  HeadingFeature({ enabledHeadingSizes: ['h2', 'h3', 'h4'] }),
                  FixedToolbarFeature(),
                  InlineToolbarFeature(),
                ],
              }),
            },
          ],
        },
        {
          name: 'meta',
          label: 'SEO',
          localized: true,
          fields: [
            OverviewField({ titlePath: 'meta.title', descriptionPath: 'meta.description', imagePath: 'meta.image' }),
            MetaTitleField({ hasGenerateFn: true }),
            MetaImageField({ relationTo: 'media' }),
            MetaDescriptionField({}),
            PreviewField({ hasGenerateFn: true, titlePath: 'meta.title', descriptionPath: 'meta.description' }),
          ],
        },
      ],
    },
    {
      name: 'type',
      type: 'select',
      required: true,
      defaultValue: 'sports',
      options: [...ACTIVITY_TYPES],
      admin: { position: 'sidebar', description: 'Which group it is listed under on the Activities page.' },
      index: true,
    },
    {
      name: 'languages',
      type: 'select',
      hasMany: true,
      defaultValue: ['en', 'zh'],
      options: [
        { label: 'English', value: 'en' },
        { label: '中文', value: 'zh' },
      ],
      admin: {
        position: 'sidebar',
        description: 'Which language versions are published. The Activities page only lists activities in the visitor\'s language.',
      },
      index: true,
    },
    {
      name: 'wpId',
      type: 'number',
      admin: { position: 'sidebar', readOnly: true, description: 'Original WordPress post ID' },
      index: true,
    },
    slugField({ localized: true, disableUnique: true, slugify: unicodeSlugify }),
  ],
  hooks: {
    afterChange: [revalidateActivity],
    afterDelete: [revalidateActivityDelete],
  },
  versions: {
    drafts: { autosave: { interval: 100 }, schedulePublish: true },
    maxPerDoc: 50,
  },
}
