import fs from 'fs/promises'
import path from 'path'
import type { Payload, Where } from 'payload'

import { restoreMediaFiles } from './blobRepair'

/**
 * Publications section: the Hua Ling newsletter archive and the Hwa Chong
 * Centennial Commemorative Book. Safe to re-run.
 *
 * importIssuePdfs: brings in issue PDFs that the first import missed (their
 * links pointed at /wp-content/... on the old site). Run in batches.
 * seedPublications: gives each issue post its number and PDF, drops the old
 * inline PDF link from its text, and lays out both pages.
 */

// A new object per call: Payload hooks keep state on req.context, so a shared
// object would carry one call's upload state into the next.
const ctx = () => ({ disableRevalidate: true })
const OLD_SITE = 'https://www.hcalumni.sg/wp-content/uploads'

type Lexical = { root: { children: Record<string, unknown>[] } & Record<string, unknown> }

const issueNumber = (title?: string | null) => Number(title?.match(/(\d+)/)?.[1]) || null

/** The PDF link in an issue's text: either an imported Blob file or an old-site path */
function pdfRef(content: unknown): { blobName?: string; wpFile?: string } | null {
  const url = JSON.stringify(content || '').match(/"url":"([^"]+?\.pdf)"/)?.[1]
  if (!url) return null
  if (url.includes('blob.vercel-storage.com/')) return { blobName: decodeURIComponent(url.split('/').pop()!) }
  const wp = url.replace(/^(https?:\/\/(www\.)?hcalumni\.sg)?\/wp-content\/uploads\//, '')
  return { wpFile: decodeURIComponent(wp) }
}

async function issuePosts(payload: Payload) {
  const res = await payload.find({
    collection: 'posts',
    locale: 'en',
    depth: 0,
    limit: 300,
    pagination: false,
    where: { title: { like: 'Edition' } },
  })
  return res.docs
    .filter((p) => /edition\s+(of\s+)?hua ling/i.test(p.title || ''))
    .map((p) => ({ post: p, n: issueNumber(p.title)! }))
    .filter((x) => x.n)
}

async function findPdf(payload: Payload, ref: { blobName?: string; wpFile?: string }) {
  const where: Where = ref.blobName ? { filename: { equals: ref.blobName } } : { wpFile: { equals: ref.wpFile } }
  return (await payload.find({ collection: 'media', where, limit: 1, depth: 0 })).docs[0]
}

async function readSource(source: string, file: string): Promise<Buffer> {
  if (/^https?:/.test(source)) {
    const res = await fetch(`${source}/${file.split('/').map(encodeURIComponent).join('/')}`)
    if (!res.ok) throw new Error(`${file}: ${res.status}`)
    return Buffer.from(await res.arrayBuffer())
  }
  return fs.readFile(path.join(source, file))
}

export async function importIssuePdfs(payload: Payload, opts: { source?: string; from?: number; to?: number } = {}) {
  const source = opts.source || OLD_SITE
  const done: number[] = []
  const already: number[] = []
  const failed: string[] = []
  for (const { post, n } of await issuePosts(payload)) {
    if ((opts.from && n < opts.from) || (opts.to && n > opts.to)) continue
    if (post.issue?.pdf) {
      already.push(n)
      continue
    }
    const ref = pdfRef(post.content)
    if (!ref) {
      failed.push(`${n}: no PDF link`)
      continue
    }
    if (await findPdf(payload, ref)) {
      already.push(n)
      continue
    }
    if (!ref.wpFile) {
      failed.push(`${n}: linked Blob file ${ref.blobName} has no media record`)
      continue
    }
    try {
      const data = await readSource(source, ref.wpFile)
      await payload.create({
        collection: 'media',
        data: { alt: `Hua Ling ${n}`, wpFile: ref.wpFile },
        file: { data, mimetype: 'application/pdf', name: path.basename(ref.wpFile), size: data.length },
        context: ctx(),
      })
      done.push(n)
    } catch (err) {
      failed.push(`${n}: ${(err as Error).message}`)
    }
  }
  return { imported: done, already: already.length, failed }
}

export const COVERS_DIR = path.join(process.cwd(), 'src/migration/data/hualing-covers')

/** Gives each issue the cover rendered from its PDF's front page (files in data/hualing-covers) */
export async function attachIssueCovers(payload: Payload, opts: { dir?: string; from?: number; to?: number } = {}) {
  const dir = opts.dir || COVERS_DIR
  const attached: number[] = []
  const failed: string[] = []
  for (const { post, n } of await issuePosts(payload)) {
    if ((opts.from && n < opts.from) || (opts.to && n > opts.to)) continue
    if (post.issue?.cover) continue
    const name = `hua-ling-${String(n).padStart(2, '0')}-cover.jpg`
    try {
      let media = (await payload.find({ collection: 'media', where: { filename: { equals: name } }, limit: 1, depth: 0 })).docs[0]
      if (!media) {
        const data = await fs.readFile(path.join(dir, name))
        media = await payload.create({
          collection: 'media',
          data: { alt: `Hua Ling issue ${n}, front page` },
          file: { data, mimetype: 'image/jpeg', name, size: data.length },
          context: ctx(),
        })
      }
      await payload.update({
        collection: 'posts',
        id: post.id,
        locale: 'en',
        data: { issue: { ...(post.issue || {}), number: post.issue?.number ?? n, cover: media.id } },
        context: ctx(),
      })
      attached.push(n)
    } catch (err) {
      failed.push(`${n}: ${(err as Error).message}`)
    }
  }
  return { attached: attached.length, failed }
}

/** Writes back any cover files missing from Blob, from the bundled covers */
export async function restoreIssueCovers(payload: Payload, dir = COVERS_DIR) {
  return restoreMediaFiles(payload, {
    prefix: 'hua-ling-',
    readOriginal: async (doc) =>
      /^hua-ling-\d+-cover\.jpg$/.test(doc.filename || '') ? fs.readFile(path.join(dir, doc.filename!)) : null,
  })
}

/** Removes the short paragraph that only carried the PDF link, and empty trailing paragraphs */
function withoutPdfLink(content: unknown): Lexical | null {
  if (!content || typeof content !== 'object') return null
  const c = structuredClone(content) as Lexical
  const text = (n: unknown): string =>
    JSON.stringify(n).match(/"text":"([^"]*)"/g)?.map((m) => m.slice(8, -1)).join('') || ''
  const before = c.root.children.length
  c.root.children = c.root.children.filter((node) => {
    const json = JSON.stringify(node)
    const t = text(node).replace(/\s|&nbsp;| /g, '')
    if (json.includes('.pdf') && t.length <= 60) return false
    return !(node.type === 'paragraph' && t === '' && !json.includes('"upload"'))
  })
  return c.root.children.length === before ? null : c
}

const byFilename = async (payload: Payload, filename: string) =>
  (await payload.find({ collection: 'media', where: { filename: { equals: filename } }, limit: 1, depth: 0 })).docs[0]?.id

export async function seedPublications(payload: Payload) {
  const failed: string[] = []
  let numbered = 0
  let cleaned = 0

  for (const { post, n } of await issuePosts(payload)) {
    try {
      // The inline link is removed after the first run, so keep a PDF that's already set
      const ref = pdfRef(post.content)
      const existing = typeof post.issue?.pdf === 'object' ? post.issue?.pdf?.id : post.issue?.pdf
      const pdf = (ref ? await findPdf(payload, ref) : null) ?? (existing ? { id: existing } : null)
      if (!pdf) failed.push(`${n}: PDF not in media library`)
      const en = withoutPdfLink(post.content)
      await payload.update({
        collection: 'posts',
        id: post.id,
        locale: 'en',
        data: { issue: { ...(post.issue || {}), number: n, pdf: pdf?.id ?? null }, ...(en ? { content: en as never } : {}) },
        context: ctx(),
      })
      numbered++
      if (en) cleaned++
      const zh = await payload.findByID({ collection: 'posts', id: post.id, locale: 'zh', fallbackLocale: false, depth: 0 })
      const zhClean = withoutPdfLink(zh.content)
      if (zhClean) {
        await payload.update({ collection: 'posts', id: post.id, locale: 'zh', data: { content: zhClean as never }, context: ctx() })
      }
    } catch (err) {
      failed.push(`${n}: ${(err as Error).message}`)
    }
  }

  const pageBySlug = async (slug: string) =>
    (await payload.find({ collection: 'pages', where: { slug: { equals: slug } }, limit: 1, depth: 0, locale: 'en' })).docs[0]
  const pubPage = await pageBySlug('publications')
  const bookPage = await pageBySlug('hwa-chong-centennial-commemorative-book')
  const story = (await payload.find({ collection: 'posts', where: { wpId: { equals: 7817 } }, limit: 1, depth: 0 })).docs[0]
  const cover = await byFilename(payload, 'WhatsApp-Image-2021-03-18-at-2.10.15-PM.jpeg')
  const bookPdf = await byFilename(payload, '《百年情》电子版2 已修.pdf')
  const chapters = (
    await Promise.all(
      [
        '1-校史篇-1-scaled.png',
        '2-人物篇-1-scaled.png',
        '3-怀旧篇-1-scaled.png',
        '4-学余篇-1-scaled.png',
        '5-文艺篇-1-scaled.png',
        '6-展望篇-1-scaled.png',
        'WhatsApp-Image-2021-03-20-at-5.07.12-PM.jpeg',
      ].map((f) => byFilename(payload, f)),
    )
  ).filter(Boolean) as number[]

  if (pubPage) {
    const related = (title: string, text: string) =>
      bookPage ? [{ title, text, image: cover ?? null, page: bookPage.id }] : []
    const layouts = {
      en: [
        {
          blockType: 'issueArchive',
          intro:
            'Hua Ling 华岭 is the newsletter of the Hwa Chong Alumni Association, published since 1990. Every issue is here to read.',
          story: story?.id ?? null,
          related: related(
            'Hwa Chong Centennial Commemorative Book',
            'Published for the 2019 centennial celebrations and now available online.',
          ),
        },
      ],
      zh: [
        {
          blockType: 'issueArchive',
          intro: '《华岭》是华中校友会会讯，自1990年创刊，历期刊物均可在此阅读。',
          story: story?.id ?? null,
          related: related('《百年华中情》', '2019年母校百年校庆纪念特刊，电子版已挂上网。'),
        },
      ],
    }
    for (const locale of ['en', 'zh'] as const) {
      await payload.update({
        collection: 'pages',
        id: pubPage.id,
        locale,
        data: { layout: layouts[locale] as never, _status: 'published' },
        context: ctx(),
      })
    }
  } else failed.push('publications page missing')

  if (bookPage) {
    const shared = { blockType: 'bookFeature', cover: cover ?? null, pdf: bookPdf ?? null, chapters }
    const layouts = {
      en: [
        {
          ...shared,
          body: [
            '“Hwa Chong Centennial Commemorative Book”, published and launched during the 2019 Centennial celebrations, is now available online. Enjoy your trip down Hwa Chong’s centennial memory lane.',
            'The editorial team also wishes to express our utmost appreciation to all readers who have shared your comments, feedback and input, following the book launch in 2019. Where applicable and appropriate, we have incorporated these feedback in this online digital copy. Thank you.',
          ].join('\n\n'),
          buttonLabel: 'Download the book',
        },
      ],
      zh: [
        {
          ...shared,
          body: [
            '在2019年母校一百年系列庆祝活动中出版的《百年华中情》纪念特刊，已经挂在校友会网页上了。电子版在编辑期间，内容有些属于编辑方针，依然保留，有几处蒙学长指点赐教，我们一一做了修饰。',
            '祝大家阅读愉快。',
          ].join('\n\n'),
          signoff: '《百年华中情》编辑委员会敬启',
          buttonLabel: '下载《百年华中情》电子版',
        },
      ],
    }
    for (const locale of ['en', 'zh'] as const) {
      await payload.update({
        collection: 'pages',
        id: bookPage.id,
        locale,
        data: { layout: layouts[locale] as never, _status: 'published' },
        context: ctx(),
      })
    }
  } else failed.push('centennial page missing')

  return {
    done: failed.length === 0,
    message: `Publications: ${numbered} issues numbered, ${cleaned} texts tidied, ${chapters.length} chapter images, cover ${cover ? 'found' : 'missing'}, book PDF ${bookPdf ? 'found' : 'missing'}`,
    failed,
  }
}
