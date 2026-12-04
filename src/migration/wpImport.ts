/**
 * Shared WordPress import logic, used by scripts/import-wp.ts (CLI) and the
 * /next/import-wp route (runs on Vercel in time-limited batches).
 *
 * Import the WordPress export (content-export/*.json) into Payload.
 *
 *   pnpm import:wp --uploads "C:\path\to\public_html\wp-content\uploads"
 *   pnpm import:wp --media-url https://www.hcalumni.sg/wp-content/uploads
 *   pnpm import:wp --skip-media --limit 20        (quick dry run without images)
 *
 * Safe to re-run: categories, media, posts and pages are matched on their
 * WordPress ids/paths and updated instead of duplicated.
 */
import fs from 'fs/promises'
import crypto from 'crypto'
import path from 'path'
import { JSDOM } from 'jsdom'
import type { Payload } from 'payload'
import {
  convertHTMLToLexical,
  editorConfigFactory,
  type SanitizedServerEditorConfig,
} from '@payloadcms/richtext-lexical'


type Locale = 'en' | 'zh'
type WpLocale = {
  wpId: number
  title: string
  slug: string
  html: string
  excerpt: string
  date: string
  parentWpId: number | null
  menuOrder: number
  featuredImage: string | null
  categories: string[]
  seo: { title: string | null; description: string | null }
  usesPageBuilder: boolean
  oldSlugs: string[]
}
type WpDoc = {
  key: string
  slug: string
  date: string
  categories: string[]
  featuredImage: string | null
  locales: Partial<Record<Locale, WpLocale>>
}
type WpCategory = { key: string; slug: string; title: Partial<Record<Locale, string>> }
type WpMedia = { file: string; wpId: number | null; alt: string; title: string; mime: string | null }
type WpRedirect = { from: string; to: string; type: number }

// Pages that only existed for WooCommerce, MemberPress or Gravity Forms flows.
const SKIP_PAGES = new Set([
  'shop', 'cart', 'checkout', 'my-account', 'account', 'login', 'thank-you', 'cny-2024',
  '商店', '购物车', '结帐', '我的帐户',
])

const MIME: Record<string, string> = {
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.gif': 'image/gif',
  '.webp': 'image/webp', '.svg': 'image/svg+xml', '.pdf': 'application/pdf',
  '.mp4': 'video/mp4', '.mp3': 'audio/mpeg',
}

export type ImportOptions = {
  content: string
  uploads?: string
  mediaUrl?: string
  skipMedia?: boolean
  limit?: number
  only?: string // posts | pages | categories | media | redirects
  /** Skip posts, pages and redirects that already exist (resumable batches) */
  skipExisting?: boolean
  /** Stop cleanly when Date.now() passes this; runImport then returns done: false */
  deadline?: number
}

let opts: ImportOptions & { limit: number } = { content: './content-export', limit: Infinity }

class OutOfTime extends Error {}
function checkTime() {
  if (opts.deadline && Date.now() > opts.deadline) throw new OutOfTime()
}

const ctx = { disableRevalidate: true }

async function readJSON<T>(name: string): Promise<T> {
  return JSON.parse(await fs.readFile(path.join(opts.content, `${name}.json`), 'utf8')) as T
}

// ---------------------------------------------------------------- media ----
type MediaRef = { id: number | string; url: string }
const mediaMap = new Map<string, MediaRef>()

async function loadFile(file: string): Promise<Buffer | null> {
  if (opts.uploads) {
    try {
      return await fs.readFile(path.join(opts.uploads, ...file.split('/')))
    } catch {
      return null
    }
  }
  if (opts.mediaUrl) {
    const url = `${opts.mediaUrl.replace(/\/$/, '')}/${file.split('/').map(encodeURIComponent).join('/')}`
    const res = await fetch(url)
    if (!res.ok) return null
    return Buffer.from(await res.arrayBuffer())
  }
  return null
}

async function importMedia(payload: Payload, media: WpMedia[]) {
  const existing = await payload.find({
    collection: 'media',
    limit: 0,
    pagination: false,
    depth: 0,
    select: { wpFile: true, url: true },
  })
  for (const m of existing.docs) if (m.wpFile) mediaMap.set(m.wpFile, { id: m.id, url: m.url || '' })
  if (opts.skipMedia) return

  let done = 0
  const missing: string[] = []
  for (const m of media) {
    if (mediaMap.has(m.file)) continue
    checkTime()
    const data = await loadFile(m.file)
    if (!data) {
      missing.push(m.file)
      continue
    }
    const ext = path.extname(m.file).toLowerCase()
    try {
      const doc = await payload.create({
        collection: 'media',
        data: { alt: m.alt || '', wpFile: m.file },
        file: {
          data,
          mimetype: m.mime || MIME[ext] || 'application/octet-stream',
          name: path.basename(m.file),
          size: data.length,
        },
        context: ctx,
      })
      mediaMap.set(m.file, { id: doc.id, url: doc.url || '' })
    } catch (err) {
      missing.push(`${m.file} (${(err as Error).message})`)
    }
    if (++done % 50 === 0) payload.logger.info(`media: ${done} uploaded`)
  }
  payload.logger.info(`media: ${mediaMap.size} available, ${missing.length} missing`)
  if (missing.length) {
    payload.logger.warn(`missing media (first 20): ${missing.slice(0, 20).join(', ')}`)
    await fs.writeFile(path.join(opts.content, 'missing-media.txt'), missing.join('\n')).catch(() => undefined)
  }
}

// ------------------------------------------------------------ richtext ----
type LexNode = Record<string, unknown> & { type: string; children?: LexNode[] }

let editorConfig: SanitizedServerEditorConfig

function htmlToNodes(html: string): LexNode[] {
  if (!html.trim()) return []
  const state = convertHTMLToLexical({ editorConfig, html, JSDOM })
  return (state.root.children as LexNode[]).filter((n) => {
    // drop empty paragraphs left over from layout shortcodes
    return !(n.type === 'paragraph' && (!n.children || n.children.length === 0))
  })
}

function mediaBlockNode(mediaId: number | string): LexNode {
  return {
    type: 'block',
    version: 2,
    format: '',
    fields: { id: crypto.randomUUID().replace(/-/g, '').slice(0, 24), blockName: '', blockType: 'mediaBlock', media: mediaId },
  }
}

const IMG_RE = /<img data-wp-file="([^"]+)"[^>]*>/g

function decode(s: string) {
  return s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>')
}

function resolveFileLinks(html: string): string {
  return html.replace(/href="wpfile:([^"]+)"/g, (_m, f) => {
    const ref = mediaMap.get(decode(f))
    return `href="${ref?.url || `/wp-content/uploads/${decode(f)}`}"`
  })
}

/** Split HTML at images: returns alternating html strings and media ids. */
function segments(html: string): Array<string | MediaRef> {
  const out: Array<string | MediaRef> = []
  let last = 0
  for (const m of html.matchAll(IMG_RE)) {
    out.push(html.slice(last, m.index))
    const ref = mediaMap.get(decode(m[1]))
    if (ref) out.push(ref)
    last = (m.index || 0) + m[0].length
  }
  out.push(html.slice(last))
  return out
}

function textParagraph(text: string): LexNode {
  return {
    type: 'paragraph', version: 1, direction: 'ltr', format: '', indent: 0, textFormat: 0, textStyle: '',
    children: [{ type: 'text', version: 1, text, detail: 0, format: 0, mode: 'normal', style: '' }],
  }
}

function postContent(html: string, fallbackText: string) {
  const children: LexNode[] = []
  for (const seg of segments(resolveFileLinks(html))) {
    if (typeof seg === 'string') children.push(...htmlToNodes(seg))
    else children.push(mediaBlockNode(seg.id))
  }
  if (!children.length) children.push(textParagraph(fallbackText))
  return { root: { type: 'root', version: 1, direction: 'ltr', format: '', indent: 0, children } }
}

function pageLayout(html: string) {
  const layout: Record<string, unknown>[] = []
  for (const seg of segments(resolveFileLinks(html))) {
    if (typeof seg === 'string') {
      const nodes = htmlToNodes(seg)
      if (!nodes.length) continue
      layout.push({
        blockType: 'content',
        columns: [{ size: 'full', richText: { root: { type: 'root', version: 1, direction: 'ltr', format: '', indent: 0, children: nodes } } }],
      })
    } else {
      layout.push({ blockType: 'mediaBlock', media: seg.id })
    }
  }
  return layout
}

function plainText(html: string, max = 160) {
  const t = decode(html.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim()
  return t.length > max ? `${t.slice(0, max - 1).trimEnd()}…` : t
}

// ------------------------------------------------------------- slugs -----
const usedSlugs: Record<string, Map<string, string>> = {}
function slugFor(collection: string, locale: Locale, slug: string, key: string) {
  const bucket = usedSlugs[`${collection}:${locale}`]
  for (const [s, k] of bucket || []) if (k === key) return s
  return uniqueSlug(collection, locale, slug, key)
}
function uniqueSlug(collection: string, locale: Locale, slug: string, key: string) {
  const bucket = (usedSlugs[`${collection}:${locale}`] ||= new Map())
  let candidate = slug
  let n = 2
  while (bucket.has(candidate) && bucket.get(candidate) !== key) candidate = `${slug}-${n++}`
  bucket.set(candidate, key)
  return candidate
}

// ----------------------------------------------------------- importers ----
const categoryMap = new Map<string, number | string>()

async function importCategories(payload: Payload, cats: WpCategory[]) {
  for (const c of cats) {
    const found = await payload.find({ collection: 'categories', where: { slug: { equals: c.slug } }, limit: 1, depth: 0 })
    let id = found.docs[0]?.id
    const en = c.title.en || c.title.zh || c.slug
    if (!id) {
      const doc = await payload.create({ collection: 'categories', locale: 'en', data: { title: en, slug: c.slug, generateSlug: false }, context: ctx })
      id = doc.id
    } else {
      await payload.update({ collection: 'categories', id, locale: 'en', data: { title: en }, context: ctx })
    }
    if (c.title.zh) await payload.update({ collection: 'categories', id, locale: 'zh', data: { title: c.title.zh }, context: ctx })
    categoryMap.set(c.key, id)
  }
  payload.logger.info(`categories: ${categoryMap.size}`)
}

async function upsert(payload: Payload, collection: 'posts' | 'pages', wpId: number) {
  const found = await payload.find({ collection, where: { wpId: { equals: wpId } }, limit: 1, depth: 0, draft: true })
  return found.docs[0]?.id
}

async function importPosts(payload: Payload, posts: WpDoc[]) {
  let n = 0
  for (const p of posts) {
    if (n >= opts.limit) break
    checkTime()
    const locales = (['en', 'zh'] as Locale[]).filter((l) => p.locales[l])
    const primary = p.locales[locales[0]]!
    for (const l of locales) uniqueSlug('posts', l, p.locales[l]!.slug, p.key)
    if (opts.skipExisting && (await upsert(payload, 'posts', primary.wpId))) {
      n++
      continue
    }
    const hero = p.featuredImage ? mediaMap.get(p.featuredImage)?.id : undefined
    const shared = {
      _status: 'published' as const,
      publishedAt: new Date(p.date).toISOString(),
      languages: locales,
      wpId: primary.wpId,
      heroImage: hero,
      categories: p.categories.map((k) => categoryMap.get(k)).filter(Boolean) as (number | string)[],
    }
    let id = await upsert(payload, 'posts', primary.wpId)
    for (const locale of locales) {
      const v = p.locales[locale]!
      const data = {
        ...shared,
        title: v.title || plainText(v.html, 80) || v.slug,
        slug: slugFor('posts', locale, v.slug, p.key),
        generateSlug: false,
        content: postContent(v.html, plainText(v.excerpt, 300) || v.title),
        meta: {
          title: v.seo.title || undefined,
          description: v.seo.description || plainText(v.excerpt || v.html),
          image: hero,
        },
      }
      try {
        if (!id) {
          const doc = await payload.create({ collection: 'posts', locale, data: data as never, context: ctx })
          id = doc.id
        } else {
          await payload.update({ collection: 'posts', id, locale, data: data as never, context: ctx })
        }
      } catch (err) {
        payload.logger.error(`post ${v.wpId} (${locale}) ${v.slug}: ${(err as Error).message}`)
      }
    }
    if (++n % 25 === 0) payload.logger.info(`posts: ${n}/${Math.min(posts.length, opts.limit)}`)
  }
  payload.logger.info(`posts: ${n} imported`)
}

async function importPages(payload: Payload, pages: WpDoc[], redirects: WpRedirect[]) {
  const bySlug = new Map<number, string>()
  for (const p of pages) for (const v of Object.values(p.locales)) if (v) bySlug.set(v.wpId, v.slug)

  let n = 0
  for (const p of pages) {
    if (n >= opts.limit) break
    const locales = (['en', 'zh'] as Locale[]).filter((l) => {
      const v = p.locales[l]
      return v && !SKIP_PAGES.has(v.slug) && v.html.trim()
    })
    if (!locales.length) continue
    checkTime()
    const primary = p.locales[locales[0]]!
    let id = await upsert(payload, 'pages', primary.wpId)
    if (id && opts.skipExisting) {
      for (const locale of locales) {
        const v = p.locales[locale]!
        if (v.slug !== 'home' && v.slug !== '主页') uniqueSlug('pages', locale, v.slug, p.key)
        if (v.parentWpId && bySlug.has(v.parentWpId)) {
          redirects.push({ from: `/${bySlug.get(v.parentWpId)}/${v.slug}`, to: `${locale === 'zh' ? '/zh' : ''}/${v.slug}`, type: 301 })
        }
      }
      n++
      continue
    }
    for (const locale of locales) {
      const v = p.locales[locale]!
      const slug = v.slug === 'home' || v.slug === '主页' ? 'home' : uniqueSlug('pages', locale, v.slug, p.key)
      const data = {
        _status: 'published' as const,
        publishedAt: new Date(p.date).toISOString(),
        wpId: primary.wpId,
        title: v.title,
        slug,
        generateSlug: false,
        hero: { type: 'none' },
        layout: pageLayout(v.html),
        meta: { title: v.seo.title || undefined, description: v.seo.description || plainText(v.html) },
      }
      try {
        if (!id) {
          const doc = await payload.create({ collection: 'pages', locale, data: data as never, context: ctx })
          id = doc.id
        } else {
          await payload.update({ collection: 'pages', id, locale, data: data as never, context: ctx })
        }
      } catch (err) {
        payload.logger.error(`page ${v.wpId} (${locale}) ${v.slug}: ${(err as Error).message}`)
      }
      // WordPress served child pages under their parent: /about/advisors
      if (v.parentWpId && bySlug.has(v.parentWpId)) {
        const prefix = locale === 'zh' ? '/zh' : ''
        redirects.push({ from: `/${bySlug.get(v.parentWpId)}/${v.slug}`, to: `${prefix}/${slug}`, type: 301 })
      }
    }
    n++
  }
  payload.logger.info(`pages: ${n} imported`)
}

/** slug -> new URL, so old redirect targets (often nested WordPress paths) point at live pages */
async function buildUrlMap(payload: Payload) {
  const map = { en: new Map<string, string>(), zh: new Map<string, string>() }
  for (const locale of ['zh', 'en'] as Locale[]) {
    for (const collection of ['pages', 'posts'] as const) {
      const res = await payload.find({ collection, locale, fallbackLocale: false, limit: 0, pagination: false, depth: 0, select: { slug: true } })
      for (const d of res.docs) {
        if (!d.slug) continue
        const p = d.slug === 'home' ? '/' : `/${d.slug}`
        map[locale].set(d.slug, locale === 'zh' ? (p === '/' ? '/zh' : `/zh${p}`) : p)
      }
    }
  }
  return map
}

const hasCJK = (s: string) => /[\u3400-\u9fff]/.test(s)

async function importRedirects(payload: Payload, input: WpRedirect[]) {
  const urlMap = await buildUrlMap(payload)
  const redirects: WpRedirect[] = []
  for (const r of input) {
    const last = r.to.split('/').filter(Boolean).pop() || ''
    const prefer: Locale = hasCJK(r.from) ? 'zh' : 'en'
    const to = urlMap[prefer].get(last) || urlMap[prefer === 'zh' ? 'en' : 'zh'].get(last) || r.to
    redirects.push({ ...r, to })
    // Chinese WordPress URLs reach us as /zh/... after the ?lang=zh-hans redirect
    if (hasCJK(r.from) && !r.from.startsWith('/zh/')) redirects.push({ ...r, from: `/zh${r.from}`, to })
  }
  const seen = new Set<string>()
  let n = 0
  for (const r of redirects) {
    if (seen.has(r.from) || r.from === r.to) continue
    seen.add(r.from)
    checkTime()
    const found = await payload.find({ collection: 'redirects', where: { from: { equals: r.from } }, limit: 1, depth: 0 })
    if (found.docs[0] && opts.skipExisting) continue
    const data = { from: r.from, to: { type: 'custom' as const, url: r.to } }
    if (found.docs[0]) await payload.update({ collection: 'redirects', id: found.docs[0].id, data, context: ctx })
    else await payload.create({ collection: 'redirects', data, context: ctx })
    n++
  }
  payload.logger.info(`redirects: ${n}`)
}

// ----------------------------------------------------------------- run ----
export async function runImport(payload: Payload, options: ImportOptions): Promise<{ done: boolean; message: string }> {
  opts = { ...options, limit: options.limit ?? Infinity }
  mediaMap.clear()
  categoryMap.clear()
  for (const k of Object.keys(usedSlugs)) delete usedSlugs[k]
  editorConfig = await editorConfigFactory.default({ config: payload.config })

  const [categories, media, posts, pages, redirects] = await Promise.all([
    readJSON<WpCategory[]>('categories'),
    readJSON<WpMedia[]>('media'),
    readJSON<WpDoc[]>('posts'),
    readJSON<WpDoc[]>('pages'),
    readJSON<WpRedirect[]>('redirects'),
  ])

  const run = (step: string) => !opts.only || opts.only === step
  try {
    if (run('categories')) await importCategories(payload, categories)
    else for (const c of categories) {
      const f = await payload.find({ collection: 'categories', where: { slug: { equals: c.slug } }, limit: 1, depth: 0 })
      if (f.docs[0]) categoryMap.set(c.key, f.docs[0].id)
    }
    if (run('media')) await importMedia(payload, media)
    else await importMedia(payload, []) // load the existing media map only
    if (run('posts')) await importPosts(payload, posts)
    const extraRedirects: WpRedirect[] = []
    if (run('pages')) await importPages(payload, pages, extraRedirects)
    if (run('redirects') || run('pages')) await importRedirects(payload, [...redirects, ...extraRedirects])
  } catch (err) {
    if (err instanceof OutOfTime) {
      return { done: false, message: `Paused: ${mediaMap.size} media available so far. Call again to continue.` }
    }
    throw err
  }
  payload.logger.info('Import finished')
  return { done: true, message: `Import finished: ${mediaMap.size} media` }
}
