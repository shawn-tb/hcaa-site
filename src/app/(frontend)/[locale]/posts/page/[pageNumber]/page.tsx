import type { Metadata } from 'next/types'

import { notFound } from 'next/navigation'
import React from 'react'

import { isLocale, localePath, locales } from '@/i18n/config'
import { SITE_NAME } from '@/utilities/generateMeta'
import PageClient from './page.client'
import { findPosts, PostsListing, postsHeading, POSTS_PER_PAGE } from '../../listing'
import configPromise from '@payload-config'
import { newsWhere } from '@/utilities/newsWhere'
import { getPayload } from 'payload'

export const revalidate = 600

type Args = { params: Promise<{ locale: string; pageNumber: string }> }

export default async function Page({ params }: Args) {
  const { locale, pageNumber } = await params
  const page = Number(pageNumber)
  if (!isLocale(locale) || !Number.isInteger(page) || page < 1) notFound()

  const posts = await findPosts(locale, page)
  if (!posts.docs.length) notFound()

  return (
    <>
      <PageClient />
      <PostsListing locale={locale} posts={posts} />
    </>
  )
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { locale, pageNumber } = await params
  if (!isLocale(locale)) return {}
  return {
    title: `${postsHeading[locale]} (${pageNumber}) | ${SITE_NAME}`,
    alternates: { canonical: localePath(locale, `/posts/page/${pageNumber}`) },
  }
}

export async function generateStaticParams() {
  const payload = await getPayload({ config: configPromise })
  const params: { locale: string; pageNumber: string }[] = []
  for (const locale of locales) {
    const { totalDocs } = await payload.count({
      collection: 'posts',
      overrideAccess: false,
      where: await newsWhere(payload, locale),
    })
    const totalPages = Math.ceil(totalDocs / POSTS_PER_PAGE)
    for (let i = 1; i <= totalPages; i++) params.push({ locale, pageNumber: String(i) })
  }
  return params
}
