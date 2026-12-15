import { formBuilderPlugin } from '@payloadcms/plugin-form-builder'
import { mcpPlugin } from '@payloadcms/plugin-mcp'
import { nestedDocsPlugin } from '@payloadcms/plugin-nested-docs'
import { redirectsPlugin } from '@payloadcms/plugin-redirects'
import { seoPlugin } from '@payloadcms/plugin-seo'
import { searchPlugin } from '@payloadcms/plugin-search'
import { Plugin } from 'payload'
import { revalidateRedirects } from '@/hooks/revalidateRedirects'
import { GenerateTitle, GenerateURL } from '@payloadcms/plugin-seo/types'
import { FixedToolbarFeature, HeadingFeature, lexicalEditor } from '@payloadcms/richtext-lexical'
import { searchFields } from '@/search/fieldOverrides'
import { beforeSyncWithSearch } from '@/search/beforeSync'

import { Activity, Page, Post } from '@/payload-types'
import { getServerSideURL } from '@/utilities/getURL'

const generateTitle: GenerateTitle<Post | Page | Activity> = ({ doc }) => {
  return doc?.title ? `${doc.title} | Hwa Chong Alumni Association` : 'Hwa Chong Alumni Association'
}

const generateURL: GenerateURL<Post | Page | Activity> = ({ doc }) => {
  const url = getServerSideURL()

  return doc?.slug ? `${url}/${doc.slug}` : url
}

export const plugins: Plugin[] = [
  // Lets Claude and other MCP clients work with site content at /api/mcp.
  // Each API key belongs to a user and keeps that user's access. Deleting is left out on purpose.
  mcpPlugin({
    collections: {
      pages: {
        description: 'Site pages, built from layout blocks. Localised in English (en) and Chinese (zh).',
        enabled: { find: true, create: true, update: true, delete: false },
      },
      posts: {
        description: 'News and blog posts. Localised in English (en) and Chinese (zh).',
        enabled: { find: true, create: true, update: true, delete: false },
      },
      activities: {
        description: 'Regular alumni activities (badminton, choir, calligraphy and so on) listed on the Activities page.',
        enabled: { find: true, create: true, update: true, delete: false },
      },
      categories: {
        description: 'Post categories.',
        enabled: { find: true, create: true, update: true, delete: false },
      },
      media: {
        description: 'Images and files. Read and edit details such as alt text.',
        enabled: { find: true, update: true, create: false, delete: false },
      },
    },
    globals: {
      header: { description: 'Site header navigation.', enabled: { find: true, update: true } },
      footer: { description: 'Site footer links and text.', enabled: { find: true, update: true } },
    },
    // Claude's custom connector form has no field for headers, so also accept the key
    // as ?key= on the connector URL. A Bearer header still works when no key is in the URL.
    overrideAuth: (req, getDefaultMcpAccessSettings) => {
      const url = req.url ? new URL(req.url) : null
      const keyFromUrl = url ? url.searchParams.get('key') : null
      // TEMP diagnostics: never logs the key itself
      req.payload.logger.info(
        `[mcp-auth] path=${url?.pathname} params=${url ? [...url.searchParams.keys()].join(',') : 'none'} keyLen=${keyFromUrl?.length ?? 0} bearer=${Boolean(req.headers.get('authorization'))}`,
      )
      return getDefaultMcpAccessSettings(keyFromUrl || undefined)
    },
    mcp: {
      serverOptions: {
        serverInfo: { name: 'HCAA Website', version: '1.0.0' },
      },
    },
  }),
  redirectsPlugin({
    collections: ['pages', 'posts', 'activities'],
    overrides: {
      // @ts-expect-error - This is a valid override, mapped fields don't resolve to the same type
      fields: ({ defaultFields }) => {
        return defaultFields.map((field) => {
          if ('name' in field && field.name === 'from') {
            return {
              ...field,
              admin: {
                description: 'You will need to rebuild the website when changing this field.',
              },
            }
          }
          return field
        })
      },
      hooks: {
        afterChange: [revalidateRedirects],
      },
    },
  }),
  nestedDocsPlugin({
    collections: ['categories'],
    generateURL: (docs) => docs.reduce((url, doc) => `${url}/${doc.slug}`, ''),
  }),
  seoPlugin({
    generateTitle,
    generateURL,
  }),
  formBuilderPlugin({
    fields: {
      payment: false,
    },
    formOverrides: {
      fields: ({ defaultFields }) => {
        return defaultFields.map((field) => {
          if ('name' in field && field.name === 'confirmationMessage') {
            return {
              ...field,
              editor: lexicalEditor({
                features: ({ rootFeatures }) => {
                  return [
                    ...rootFeatures,
                    FixedToolbarFeature(),
                    HeadingFeature({ enabledHeadingSizes: ['h1', 'h2', 'h3', 'h4'] }),
                  ]
                },
              }),
            }
          }
          return field
        })
      },
    },
  }),
  searchPlugin({
    collections: ['posts'],
    beforeSync: beforeSyncWithSearch,
    searchOverrides: {
      fields: ({ defaultFields }) => {
        return [...defaultFields, ...searchFields]
      },
    },
  }),
]
