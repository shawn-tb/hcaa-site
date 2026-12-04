import type { Metadata } from 'next/types'

import { notFound } from 'next/navigation'
import React from 'react'

import { isLocale, localePath } from '@/i18n/config'
import { SITE_NAME } from '@/utilities/generateMeta'
import PageClient from './page.client'
import { findPosts, PostsListing, postsHeading } from './listing'

export const dynamic = 'force-static'
export const revalidate = 600

type Args = { params: Promise<{ locale: string }> }

export default async function Page({ params }: Args) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const posts = await findPosts(locale)

  return (
    <>
      <PageClient />
      <PostsListing locale={locale} posts={posts} />
    </>
  )
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  return {
    title: `${postsHeading[locale]} | ${SITE_NAME}`,
    alternates: { canonical: localePath(locale, '/posts') },
  }
}
