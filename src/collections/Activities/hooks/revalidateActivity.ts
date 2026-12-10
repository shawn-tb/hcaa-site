import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload'

import { revalidatePath, revalidateTag } from 'next/cache'

import type { Activity } from '../../../payload-types'

// The Activities page lists every activity, so it changes with each one
const hubs = ['/activities', '/zh/例常活动']

function revalidate(slug: string | null | undefined) {
  if (slug) {
    revalidatePath(`/${slug}`)
    revalidatePath(`/zh/${slug}`)
  }
  hubs.forEach((p) => revalidatePath(p))
  revalidateTag('posts-sitemap', 'max')
}

export const revalidateActivity: CollectionAfterChangeHook<Activity> = ({ doc, previousDoc, req: { context } }) => {
  if (context.disableRevalidate) return doc
  if (doc._status === 'published') revalidate(doc.slug)
  if (previousDoc?._status === 'published' && (doc._status !== 'published' || previousDoc.slug !== doc.slug)) {
    revalidate(previousDoc.slug)
  }
  return doc
}

export const revalidateActivityDelete: CollectionAfterDeleteHook<Activity> = ({ doc, req: { context } }) => {
  if (!context.disableRevalidate) revalidate(doc?.slug)
  return doc
}
