import type { Metadata } from 'next'

import { PayloadRedirects } from '@/components/PayloadRedirects'
import configPromise from '@payload-config'
import { getPayload, type RequiredDataFromCollectionSlug } from 'payload'
import { draftMode } from 'next/headers'
import { notFound, permanentRedirect } from 'next/navigation'
import React, { cache } from 'react'
import { homeStatic } from '@/endpoints/seed/home-static'

import { RenderBlocks, fullWidth } from '@/blocks/RenderBlocks'
import { getSection } from '@/components/site/SectionNav'
import { ActivityView } from '@/components/Activity/ActivityView'
import { IssueView, isIssue } from '@/components/Issue/IssueView'
import { AlbumView, isAlbum } from '@/components/Album/AlbumView'
import { RenderHero } from '@/heros/RenderHero'
import { generateMeta } from '@/utilities/generateMeta'
import PageClient from './page.client'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { PostView } from '@/components/PostView'
import { TitleBar } from '@/components/site/TitleBar'
import { isLocale, localePath, locales, postPath, type Locale } from '@/i18n/config'

export async function generateStaticParams() {
  const payload = await getPayload({ config: configPromise })
  const params: { locale: Locale; slug: string }[] = []
  for (const locale of locales) {
    for (const collection of ['pages', 'posts', 'activities'] as const) {
      const docs = await payload.find({
        collection,
        locale,
        fallbackLocale: false,
        draft: false,
        limit: 0,
        overrideAccess: false,
        pagination: false,
        select: { slug: true },
        where: collection === 'pages' ? undefined : { languages: { contains: locale } },
      })
      for (const { slug } of docs.docs) if (slug && slug !== 'home') params.push({ locale, slug })
    }
  }
  return params
}

type Args = {
  params: Promise<{ locale: string; slug?: string }>
}

export default async function Page({ params: paramsPromise }: Args) {
  const { isEnabled: draft } = await draftMode()
  const { locale, slug = 'home' } = await paramsPromise
  if (!isLocale(locale)) notFound()
  // Decode to support Chinese slugs
  const decodedSlug = decodeURIComponent(slug)
  const url = localePath(locale, decodedSlug === 'home' ? '/' : `/${decodedSlug}`)

  let page: RequiredDataFromCollectionSlug<'pages'> | null = await queryBySlug({
    collection: 'pages',
    slug: decodedSlug,
    locale,
  })

  // Remove this once the home page has been imported
  if (!page && slug === 'home') page = homeStatic

  if (page) {
    const { hero, layout } = page
    const isHome = decodedSlug === 'home'
    const section = isHome ? null : await getSection(locale, url)
    // A page that opens with a titled hero banner uses it in place of the title bar
    const [first, ...rest] = layout || []
    const heroFirst = !isHome && first?.blockType === 'heroBanner' && Boolean(first.heading)
    const body = heroFirst ? rest : layout || []
    // Pages built only from full-width blocks lay themselves out, like the home page
    const allWide = body.length > 0 && body.every((b) => fullWidth.has(b.blockType))
    const crumbs = section && !section.links.find((l) => l.current && l.href === section.parent.href) ? [section.parent] : []
    return (
      <article className={isHome ? 'page page--home' : allWide ? 'page page--wide' : 'page'}>
        <PageClient />
        <PayloadRedirects disableNotFound url={url} />
        {draft && <LivePreviewListener />}
        {heroFirst && <RenderBlocks blocks={[first]} locale={locale} />}
        {!isHome && !heroFirst && <TitleBar crumbs={crumbs} locale={locale} title={page.title || ''} />}
        {hero?.type && hero.type !== 'none' && <RenderHero {...hero} />}
        <div className={isHome || allWide ? undefined : 'site-container page__body'}>
          <RenderBlocks blocks={body} locale={locale} />
        </div>
      </article>
    )
  }

  const activity = await queryBySlug({ collection: 'activities', slug: decodedSlug, locale })
  if (activity && (draft || activity.languages?.includes(locale))) {
    return (
      <>
        <PayloadRedirects disableNotFound url={url} />
        {draft && <LivePreviewListener />}
        <ActivityView activity={activity} locale={locale} />
      </>
    )
  }

  const post = await queryBySlug({ collection: 'posts', slug: decodedSlug, locale })
  if (post && (draft || post.languages?.includes(locale))) {
    return (
      <>
        <PayloadRedirects disableNotFound url={url} />
        {draft && <LivePreviewListener />}
        {isIssue(post) ? (
          <IssueView locale={locale} post={post} />
        ) : isAlbum(post) ? (
          <AlbumView locale={locale} post={post} />
        ) : (
          <PostView locale={locale} post={post} />
        )}
      </>
    )
  }

  // The slug may belong to the other language version, e.g. a language switch
  // from /some-english-slug to /zh/some-english-slug. Send visitors to the right URL.
  const other: Locale = locale === 'en' ? 'zh' : 'en'
  for (const collection of ['posts', 'activities'] as const) {
    const otherDoc = await queryBySlug({ collection, slug: decodedSlug, locale: other })
    if (otherDoc?.id) {
      const translated = await findLocalizedSlug(collection, otherDoc.id, locale)
      if (translated && otherDoc.languages?.includes(locale)) permanentRedirect(encodeURI(postPath(locale, translated)))
    }
  }
  const otherPage = await queryBySlug({ collection: 'pages', slug: decodedSlug, locale: other })
  if (otherPage?.id) {
    const translated = await findLocalizedSlug('pages', otherPage.id, locale)
    if (translated) permanentRedirect(encodeURI(localePath(locale, translated === 'home' ? '/' : `/${translated}`)))
  }

  return <PayloadRedirects url={url} />
}

export async function generateMetadata({ params: paramsPromise }: Args): Promise<Metadata> {
  const { locale, slug = 'home' } = await paramsPromise
  if (!isLocale(locale)) return {}
  const decodedSlug = decodeURIComponent(slug)
  const page = await queryBySlug({ collection: 'pages', slug: decodedSlug, locale })
  if (page) {
    const meta = await generateMeta({ doc: page, locale, path: decodedSlug === 'home' ? '/' : `/${decodedSlug}` })
    return withAlternates(meta, 'pages', page.id, locale)
  }
  const activity = await queryBySlug({ collection: 'activities', slug: decodedSlug, locale })
  if (activity) {
    const meta = await generateMeta({ doc: activity, locale, path: `/${decodedSlug}` })
    return withAlternates(meta, 'activities', activity.id, locale, activity.languages)
  }
  const post = await queryBySlug({ collection: 'posts', slug: decodedSlug, locale })
  const meta = await generateMeta({ doc: post, locale, path: `/${decodedSlug}` })
  return post ? withAlternates(meta, 'posts', post.id, locale, post.languages) : meta
}

/** hreflang links between the English and Chinese versions of the same document */
async function withAlternates(
  meta: Metadata,
  collection: 'pages' | 'posts' | 'activities',
  id: number | string,
  locale: Locale,
  languages?: (Locale | string)[] | null,
): Promise<Metadata> {
  const other: Locale = locale === 'en' ? 'zh' : 'en'
  if (languages && !languages.includes(other)) return meta
  const otherSlug = await findLocalizedSlug(collection, id, other)
  if (!otherSlug) return meta
  const toPath = (l: Locale, slug: string) => localePath(l, slug === 'home' ? '/' : `/${slug}`)
  const current = typeof meta.alternates?.canonical === 'string' ? meta.alternates.canonical : undefined
  return {
    ...meta,
    alternates: {
      ...meta.alternates,
      languages: {
        [locale === 'en' ? 'en' : 'zh-Hans']: current,
        [other === 'en' ? 'en' : 'zh-Hans']: toPath(other, otherSlug),
      },
    },
  }
}

const queryBySlug = cache(
  async <T extends 'pages' | 'posts' | 'activities'>({ collection, slug, locale }: { collection: T; slug: string; locale: Locale }) => {
    const { isEnabled: draft } = await draftMode()
    const payload = await getPayload({ config: configPromise })
    const result = await payload.find({
      collection,
      draft,
      locale,
      limit: 1,
      pagination: false,
      overrideAccess: draft,
      where: { slug: { equals: slug } },
    })
    return result.docs?.[0] || null
  },
)

async function findLocalizedSlug(collection: 'pages' | 'posts' | 'activities', id: number | string, locale: Locale) {
  const payload = await getPayload({ config: configPromise })
  const doc = await payload.findByID({
    collection,
    id,
    locale,
    fallbackLocale: false,
    depth: 0,
    select: { slug: true },
  })
  return doc?.slug || null
}
