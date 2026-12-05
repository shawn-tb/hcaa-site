import { APIError, type CollectionConfig } from 'payload'

import {
  FixedToolbarFeature,
  InlineToolbarFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'
import path from 'path'
import { fileURLToPath } from 'url'

import { anyone } from '../access/anyone'
import { authenticated } from '../access/authenticated'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const MB = 1024 * 1024
/** Largest file an editor can upload. Photos are shrunk after upload, so their cap only stops mistakes. */
const MAX_IMAGE = 30 * MB
const MAX_DOCUMENT = 200 * MB // the Centennial book PDF is 150 MB

export const Media: CollectionConfig = {
  slug: 'media',
  folders: true,
  hooks: {
    beforeOperation: [
      ({ operation, req, args }) => {
        if (operation !== 'create' && operation !== 'update') return args
        const file = req.file
        if (!file?.size) return args
        const isImage = file.mimetype?.startsWith('image/')
        const max = isImage ? MAX_IMAGE : MAX_DOCUMENT
        if (file.size > max) {
          throw new APIError(
            `${file.name} is ${Math.round(file.size / MB)} MB. ${isImage ? 'Photos' : 'Files'} can be up to ${max / MB} MB.`,
            400,
            undefined,
            true,
          )
        }
        return args
      },
    ],
  },
  access: {
    create: authenticated,
    delete: authenticated,
    read: anyone,
    update: authenticated,
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      //required: true,
    },
    {
      name: 'wpFile',
      type: 'text',
      index: true,
      admin: {
        readOnly: true,
        position: 'sidebar',
        description: 'Original WordPress uploads path, used by the import script',
      },
    },
    {
      name: 'caption',
      type: 'richText',
      editor: lexicalEditor({
        features: ({ rootFeatures }) => {
          return [...rootFeatures, FixedToolbarFeature(), InlineToolbarFeature()]
        },
      }),
    },
  ],
  upload: {
    // Upload to the public/media directory in Next.js making them publicly accessible even outside of Payload
    staticDir: path.resolve(dirname, '../../public/media'),
    adminThumbnail: 'thumbnail',
    // Photos, PDFs and Word documents only. Videos belong on YouTube.
    mimeTypes: [
      'image/*',
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ],
    // Shrink every photo on upload: a 6 MB phone photo is kept at about 400 KB.
    // 2400px is wider than any size the site shows. Location data (EXIF) is dropped too.
    resizeOptions: { width: 2400, height: 2400, fit: 'inside', withoutEnlargement: true },
    focalPoint: true,
    imageSizes: [
      {
        name: 'thumbnail',
        width: 300,
      },
      {
        name: 'square',
        width: 500,
        height: 500,
      },
      {
        name: 'small',
        width: 600,
      },
      {
        name: 'medium',
        width: 900,
      },
      {
        name: 'large',
        width: 1400,
      },
      {
        name: 'xlarge',
        width: 1920,
      },
      {
        name: 'og',
        width: 1200,
        height: 630,
        crop: 'center',
      },
    ],
  },
}
