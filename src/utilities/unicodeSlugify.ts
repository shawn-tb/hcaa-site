import type { Slugify } from 'payload/shared'

/**
 * Slugify that keeps Chinese (and any other) letters and digits, so titles like
 * 教师节的惊喜 produce a usable slug instead of an empty string.
 */
export const unicodeSlugify: Slugify = ({ valueToSlugify }) => {
  if (typeof valueToSlugify !== 'string') return undefined
  return valueToSlugify
    .normalize('NFKC')
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}\s_-]+/gu, '')
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
}
