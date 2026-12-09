import type { Payload } from 'payload'

/**
 * Corrections found by comparing the site with the original WordPress content
 * (December 2026 audit). Each fix is idempotent: running it twice changes nothing.
 */
const ctx = () => ({ disableRevalidate: true })
type Locale = 'en' | 'zh'
type Node = { type?: string; text?: string; children?: Node[]; [k: string]: unknown }

const textNode = (text: string): Node => ({
  type: 'text',
  text,
  mode: 'normal',
  style: '',
  detail: 0,
  format: 0,
  version: 1,
})
const paragraph = (children: Node[]): Node => ({
  type: 'paragraph',
  format: '',
  indent: 0,
  version: 1,
  direction: null,
  textStyle: '',
  textFormat: 0,
  children,
})
const linkNode = (url: string, text: string): Node => ({
  type: 'link',
  format: '',
  indent: 0,
  version: 3,
  direction: null,
  fields: { url, newTab: true, linkType: 'custom' },
  children: [textNode(text)],
})
const plain = (n: Node): string => (n.text ?? '') + (n.children || []).map(plain).join('')

/** Replace exact strings anywhere in one field of one document, in one locale */
async function replaceIn(
  payload: Payload,
  collection: 'pages' | 'posts',
  id: number,
  locale: Locale,
  field: 'layout' | 'content' | 'title',
  pairs: [string, string][],
  report: string[],
) {
  const doc = (await payload.findByID({ collection, id, locale, depth: 0, fallbackLocale: false })) as unknown as Record<
    string,
    unknown
  >
  const before = JSON.stringify(doc[field] ?? null)
  let after = before
  for (const [from, to] of pairs) after = after.split(JSON.stringify(from).slice(1, -1)).join(JSON.stringify(to).slice(1, -1))
  if (after === before) {
    report.push(`${collection} ${id} ${locale} ${field}: already correct`)
    return
  }
  await payload.update({ collection, id, locale, data: { [field]: JSON.parse(after) } as never, context: ctx() })
  report.push(`${collection} ${id} ${locale} ${field}: fixed`)
}

/** Insert a paragraph after the first top-level paragraph whose text matches */
async function insertAfter(
  payload: Payload,
  id: number,
  locale: Locale,
  match: (text: string) => boolean,
  make: () => Node,
  already: (text: string) => boolean,
  report: string[],
) {
  const doc = await payload.findByID({ collection: 'posts', id, locale, depth: 0, fallbackLocale: false })
  const content = doc.content as unknown as { root: { children: Node[] } } | null
  if (!content) return report.push(`posts ${id} ${locale}: no content`)
  const kids = content.root.children
  if (kids.some((n) => already(plain(n)))) return report.push(`posts ${id} ${locale}: already correct`)
  const at = kids.findIndex((n) => match(plain(n)))
  if (at < 0) return report.push(`posts ${id} ${locale}: anchor not found`)
  kids.splice(at + 1, 0, make())
  await payload.update({ collection: 'posts', id, locale, data: { content: content as never }, context: ctx() })
  report.push(`posts ${id} ${locale}: fixed`)
}

export async function applyContentFixes(payload: Payload) {
  const report: string[] = []

  // Advisors: 王勇城 is a typo; every other page and post spells it 王勇诚
  for (const locale of ['en', 'zh'] as const) {
    await replaceIn(payload, 'pages', 10, locale, 'layout', [['王勇城', '王勇诚']], report)
  }

  // Hwa Chong Foundation awards page: stray bracket, and two sections both numbered (IV)
  await replaceIn(
    payload,
    'pages',
    18,
    'zh',
    'layout',
    [
      ['申请书可通过电邮传递。]奖项', '申请书可通过电邮传递。奖项'],
      ['(IV) 华中基金会庄昇俦纪念基金', '(V) 华中基金会庄昇俦纪念基金'],
    ],
    report,
  )

  // Photo Gallery: the Chinese menu and original page call it 照片库
  await replaceIn(payload, 'pages', 16, 'zh', 'title', [['活动相册', '照片库']], report)

  // Hua Ling #45 and #49: the issue headline was lost along with the PDF link
  const headlines: [number, Locale, string, string][] = [
    [90, 'en', 'Main Contents', '华中大家庭五单位筹集'],
    [96, 'en', 'Main Contents', '百年树人 关乎国家未来回馈母校 传承华中精神'],
    [96, 'zh', '本期主要内容', '百年树人 关乎国家未来回馈母校 传承华中精神'],
  ]
  for (const [id, locale, anchor, line] of headlines) {
    await insertAfter(
      payload,
      id,
      locale,
      (t) => t.startsWith(anchor),
      () => paragraph([textNode(line)]),
      (t) => t.includes(line),
      report,
    )
  }

  // 承先启后: HCAA from 2016 to 2026 lost its documentary video in both languages
  const video = 'https://youtu.be/T-jJWJbNVuI'
  const videoAnchors: [Locale, string, string][] = [
    ['en', 'those who follow.', 'Watch the documentary 《承先启后》 on YouTube'],
    ['zh', '继续这段旅程。', '在YouTube观看纪录片《承先启后》'],
  ]
  for (const [locale, anchor, label] of videoAnchors) {
    await insertAfter(
      payload,
      309,
      locale,
      (t) => t.trim().endsWith(anchor),
      () => paragraph([linkNode(video, label)]),
      (t) => t.includes(label),
      report,
    )
  }
  return report
}
