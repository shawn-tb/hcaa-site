import type { CollectionConfig } from 'payload'

import {
  BlocksFeature,
  FixedToolbarFeature,
  HeadingFeature,
  HorizontalRuleFeature,
  InlineToolbarFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'

import { authenticated } from '../../access/authenticated'
import { authenticatedOrPublished } from '../../access/authenticatedOrPublished'
import { Banner } from '../../blocks/Banner/config'
import { Code } from '../../blocks/Code/config'
import { MediaBlock } from '../../blocks/MediaBlock/config'
import { generatePreviewPath } from '../../utilities/generatePreviewPath'
import { populateAuthors } from './hooks/populateAuthors'
import { revalidateDelete, revalidatePost } from './hooks/revalidatePost'

import {
  MetaDescriptionField,
  MetaImageField,
  MetaTitleField,
  OverviewField,
  PreviewField,
} from '@payloadcms/plugin-seo/fields'
import { slugField } from 'payload'
import { unicodeSlugify } from '@/utilities/unicodeSlugify'

export const Posts: CollectionConfig<'posts'> = {
  slug: 'posts',
  access: {
    create: authenticated,
    delete: authenticated,
    read: authenticatedOrPublished,
    update: authenticated,
  },
  // This config controls what's populated by default when a post is referenced
  // https://payloadcms.com/docs/queries/select#defaultpopulate-collection-config-property
  // Type safe if the collection slug generic is passed to `CollectionConfig` - `CollectionConfig<'posts'>
  defaultPopulate: {
    title: true,
    slug: true,
    categories: true,
    meta: {
      image: true,
      description: true,
    },
  },
  admin: {
    defaultColumns: ['title', 'slug', 'updatedAt'],
    livePreview: {
      url: ({ data, req }) =>
        generatePreviewPath({
          slug: data?.slug,
          collection: 'posts',
          req,
        }),
    },
    preview: (data, { req }) =>
      generatePreviewPath({
        slug: data?.slug as string,
        collection: 'posts',
        req,
      }),
    useAsTitle: 'title',
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      localized: true,
    },
    {
      type: 'tabs',
      tabs: [
        {
          fields: [
            {
              name: 'heroImage',
              type: 'upload',
              relationTo: 'media',
            },
            {
              name: 'activity',
              label: 'Activity details',
              type: 'group',
              admin: {
                description: 'Only for posts in the Activities category. Shown on the Activities page and beside the post.',
              },
              fields: [
                {
                  name: 'schedule',
                  type: 'textarea',
                  localized: true,
                  admin: { description: 'One session per line, e.g. "Every Tuesday: 7:30 PM – 9:30 PM".' },
                },
                { name: 'venue', type: 'text', localized: true },
              ],
            },
            {
              name: 'issue',
              label: 'Hua Ling issue',
              type: 'group',
              admin: {
                description: 'Only for issues of the Hua Ling newsletter. Shown in the Hua Ling archive on the Publications page.',
              },
              fields: [
                { name: 'number', type: 'number', min: 1, admin: { description: 'Issue number, e.g. 79' } },
                {
                  name: 'cover',
                  type: 'upload',
                  relationTo: 'media',
                  admin: { description: 'The front page, shown in the archive. Portrait (A4) works best.' },
                },
                { name: 'pdf', label: 'PDF', type: 'upload', relationTo: 'media' },
              ],
            },
            {
              name: 'album',
              label: 'Photo album',
              type: 'group',
              admin: {
                description:
                  'Only for event photo albums. Add the photos here, not in the content, and they show as a gallery. The hero image is the album cover. Drag photos to reorder. Choose "Create new" to upload many photos at once.',
              },
              fields: [
                {
                  name: 'photos',
                  type: 'upload',
                  relationTo: 'media',
                  hasMany: true,
                  filterOptions: { mimeType: { contains: 'image' } },
                },
                {
                  name: 'credit',
                  type: 'text',
                  localized: true,
                  admin: { description: 'Optional, e.g. "Photos by Benny Tan"' },
                },
              ],
            },
            {
              name: 'content',
              type: 'richText',
              editor: lexicalEditor({
                features: ({ rootFeatures }) => {
                  return [
                    ...rootFeatures,
                    HeadingFeature({ enabledHeadingSizes: ['h1', 'h2', 'h3', 'h4'] }),
                    BlocksFeature({ blocks: [Banner, Code, MediaBlock] }),
                    FixedToolbarFeature(),
                    InlineToolbarFeature(),
                    HorizontalRuleFeature(),
                  ]
                },
              }),
              label: false,
              localized: true,
              // Required, except for photo albums, where the photos are the content
              validate: (value: unknown, { siblingData }: { siblingData: Record<string, unknown> }) => {
                const photos = (siblingData?.album as { photos?: unknown[] } | undefined)?.photos
                if (photos?.length) return true
                const children = (value as { root?: { children?: unknown[] } } | null)?.root?.children || []
                const filled = children.some((c) => /"text":"[^"]|"type":"block"|"type":"upload"/.test(JSON.stringify(c)))
                return filled || 'Write something here, or add photos to the Photo album.'
              },
            },
          ],
          label: 'Content',
        },
        {
          fields: [
            {
              name: 'relatedPosts',
              type: 'relationship',
              admin: {
                position: 'sidebar',
              },
              filterOptions: ({ id }) => {
                return {
                  id: {
                    not_in: [id],
                  },
                }
              },
              hasMany: true,
              relationTo: 'posts',
            },
            {
              name: 'categories',
              type: 'relationship',
              admin: {
                position: 'sidebar',
              },
              hasMany: true,
              relationTo: 'categories',
            },
          ],
          label: 'Meta',
        },
        {
          name: 'meta',
          label: 'SEO',
          localized: true,
          fields: [
            OverviewField({
              titlePath: 'meta.title',
              descriptionPath: 'meta.description',
              imagePath: 'meta.image',
            }),
            MetaTitleField({
              hasGenerateFn: true,
            }),
            MetaImageField({
              relationTo: 'media',
            }),

            MetaDescriptionField({}),
            PreviewField({
              // if the `generateUrl` function is configured
              hasGenerateFn: true,

              // field paths to match the target field for data
              titlePath: 'meta.title',
              descriptionPath: 'meta.description',
            }),
          ],
        },
      ],
    },
    {
      name: 'publishedAt',
      type: 'date',
      admin: {
        date: {
          pickerAppearance: 'dayAndTime',
        },
        position: 'sidebar',
      },
      hooks: {
        beforeChange: [
          ({ siblingData, value }) => {
            if (siblingData._status === 'published' && !value) {
              return new Date()
            }
            return value
          },
        ],
      },
    },
    {
      name: 'authors',
      type: 'relationship',
      admin: {
        position: 'sidebar',
      },
      hasMany: true,
      relationTo: 'users',
    },
    // This field is only used to populate the user data via the `populateAuthors` hook
    // This is because the `user` collection has access control locked to protect user privacy
    // GraphQL will also not return mutated user data that differs from the underlying schema
    {
      name: 'populatedAuthors',
      type: 'array',
      access: {
        update: () => false,
      },
      admin: {
        disabled: true,
        readOnly: true,
      },
      fields: [
        {
          name: 'id',
          type: 'text',
        },
        {
          name: 'name',
          type: 'text',
        },
      ],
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
        description: 'Which language versions of this post are published. Listings only show posts in the visitor\'s language.',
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
    afterChange: [revalidatePost],
    afterRead: [populateAuthors],
    afterDelete: [revalidateDelete],
  },
  versions: {
    drafts: {
      autosave: {
        interval: 100, // We set this interval for optimal live preview
      },
      schedulePublish: true,
    },
    maxPerDoc: 50,
  },
}
