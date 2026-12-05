import fs from 'fs/promises'
import path from 'path'
import type { Payload } from 'payload'

/**
 * Rebuilds the Activities section: fills in each activity's schedule and venue
 * (English and Chinese), gives each its WordPress banner photo, and lays out
 * the Activities page as a list grouped by Sports and Arts. Schedules, venues
 * and photos all come from the WordPress activity posts. Safe to re-run.
 */

// A new object per call: Payload hooks keep state on req.context, so a shared
// object would carry one call's upload state into the next.
const ctx = () => ({ disableRevalidate: true })

type Activity = {
  wpId: number // the post's WordPress ID (English, or Chinese for Chinese-only posts)
  banner: string // wp-content/uploads path
  en?: { schedule?: string; venue?: string; note?: string }
  zh: { schedule?: string; venue?: string; note?: string }
}

const ASK_EN = 'For more information, please contact admin@hcalumni.sg'
const ASK_ZH = '如有任何疑问, 请联系 admin@hcalumni.sg'

const ACTIVITIES: Activity[] = [
  {
    wpId: 661,
    banner: '2017/12/hwa-chong-badminton-group.png',
    en: { schedule: 'Every Tuesday: 7:30 PM – 9:30 PM\nEvery Sunday: 2:30 PM – 4:30 PM', venue: 'HCIS MPH' },
    zh: { schedule: '每逢星期二: 7:30 PM – 9:30 PM\n每逢星期天: 2:30 PM – 4:30 PM', venue: 'HCIS MPH' },
  },
  {
    wpId: 655,
    banner: '2017/11/hwa-chong-basketball-group.png',
    en: { schedule: 'Every Wednesday: 7:30 PM – 9:30 PM', venue: 'HCI Basketball Court' },
    zh: { schedule: '每逢星期三: 7:30 PM – 9:30 PM', venue: 'HCI 校篮球场' },
  },
  {
    wpId: 646,
    banner: '2017/09/hwa-chong-chinese-calligraphy-1.png',
    en: { schedule: 'Every Sunday: 11:00 AM – 1:00 PM', venue: 'HCAA MPR 1' },
    zh: { schedule: '每逢星期天: 11:00 AM – 1:00 PM', venue: '校友会活动室 1' },
  },
  {
    wpId: 644,
    banner: '2017/08/hc-alumni-choir-performance.png',
    en: { schedule: 'Every Saturday: 2:30 PM – 4:30 PM', venue: 'HCAA MPR 2' },
    zh: { schedule: '每逢星期六: 2:30 PM – 4:30 PM', venue: '校友会活动室 2' },
  },
  {
    wpId: 663,
    banner: '2017/10/hwa-chong-alumni-calligrapy-group.png',
    en: { schedule: 'Thursdays: 1:00 PM – 4:00 PM', venue: 'HCAA MPR 1' },
    // The Chinese post gave no times; these follow the English post
    zh: { schedule: '每逢星期四: 1:00 PM – 4:00 PM', venue: '校友会活动室 1' },
  },
  {
    wpId: 648,
    banner: '2017/07/hwa-chong-voices-performance.png',
    en: { schedule: 'Every Saturday: 9:30 AM – 12:00 PM', venue: 'HCAA MPR 2' },
    zh: { schedule: '每逢星期六: 9:30 AM – 12:00 PM', venue: '校友会活动室 2' },
  },
  {
    wpId: 659,
    banner: '2017/06/hwa-chong-alumni-karaoke-performance.png',
    en: { schedule: 'Every Tuesday and Wednesday: 7:30 PM – 9:30 PM\nEvery Sunday: 3:30 PM – 5:30 PM', venue: 'HCAA MPR 1' },
    zh: { schedule: '每逢星期二和星期三: 7:30 PM – 9:30 PM\n每逢星期天: 3:30 PM – 5:30 PM', venue: '校友会活动室 1' },
  },
  { wpId: 1979, banner: '2018/09/hwa-chong-alumni-netball.png', en: { note: ASK_EN }, zh: { note: ASK_ZH } },
  {
    wpId: 657,
    banner: '2017/05/hwa-chong-alumni-qigong.png',
    en: { schedule: 'Every Monday: 7:30 PM – 9:30 PM', venue: 'HCIS ISH' },
    zh: { schedule: '每逢星期一: 7:30 PM – 9:30 PM', venue: '国际学校室内体育室' },
  },
  {
    wpId: 2158,
    banner: '2019/01/saturday-calligraphy-group.png',
    en: { schedule: 'Saturdays: 10:00 AM – 1:00 PM', venue: 'HCAA MPR 1' },
    zh: { schedule: '每逢星期六: 10:00 AM – 1:00 PM', venue: '校友会活动室 1' },
  },
  { wpId: 1964, banner: '2018/09/hwa-chong-alumni-soccer.png', en: { note: ASK_EN }, zh: { note: ASK_ZH } },
  {
    wpId: 651,
    banner: '2017/04/hwa-chong-table-tennis.png',
    en: { schedule: 'Every Thursday: 7:30 PM – 10:00 PM\nEvery Sunday: 9:00 AM – 12:30 PM', venue: 'HCI Table Tennis Room' },
    zh: { schedule: '每逢星期四: 7:30 PM – 10:00 PM\n每逢星期天: 9:00 AM – 12:30 PM', venue: '华中乒乓室' },
  },
  {
    wpId: 155,
    banner: '2017/03/hwa-chong-taichi-show.png',
    en: { schedule: 'Every Sunday: 7:15 AM – 9:30 AM', venue: 'HCI Clock Tower' },
    zh: { schedule: '每逢星期天: 7:15 AM – 9:30 AM', venue: '华中钟楼前' },
  },
  {
    wpId: 1467,
    banner: '2018/06/volleyball-hwa-chong.png',
    en: { note: 'Contact us at admin@hcvba.com for more information' },
    zh: { note: ASK_ZH },
  },
  {
    wpId: 945, // Chinese only
    banner: '2017/02/hwa-chong-alumni-choral-class.png',
    zh: { schedule: '每逢星期一和星期三: 8:00 PM – 10:00 PM', venue: '校友会活动室 2' },
  },
]

// Activities added in 2027 that had no WordPress page. Times and venues
// from the association's 2027 activities schedule. Photos reuse news posts.
type NewActivity = {
  kind: 'sports' | 'arts'
  photo: string // media filename already in the library
  en: { title: string; slug: string; schedule: string; venue: string }
  zh: { title: string; slug: string; schedule: string; venue: string }
}

const NEW_ACTIVITIES: NewActivity[] = [
  {
    kind: 'sports',
    photo: 'P2-scaled.jpeg',
    en: {
      title: 'Pickleball',
      slug: 'pickleball',
      schedule: 'Every Wednesday and Thursday: 7:00 PM – 10:00 PM\nEvery Saturday: 9:00 AM – 12:00 PM and 6:00 PM – 9:00 PM',
      venue: 'HCIS ISH',
    },
    zh: {
      title: '匹克球',
      slug: '匹克球',
      schedule: '每逢星期三和星期四: 7:00 PM – 10:00 PM\n每逢星期六: 9:00 AM – 12:00 PM 和 6:00 PM – 9:00 PM',
      venue: '国际学校室内体育室',
    },
  },
  {
    kind: 'arts',
    photo: 'IMG_9097-scaled.jpeg',
    en: {
      title: 'Dance Club',
      slug: 'dance-club',
      schedule: 'Every Saturday: 10:00 AM – 3:00 PM',
      venue: 'HCAA Exhibition Hall',
    },
    zh: { title: '校友舞蹈团', slug: '校友舞蹈团', schedule: '每逢星期六: 10:00 AM – 3:00 PM', venue: '校友会展厅' },
  },
  {
    kind: 'sports',
    photo: '20251018_180645-scaled.jpg',
    en: { title: 'Judo', slug: 'judo', schedule: 'Every Sunday: 12:00 PM – 1:30 PM', venue: 'HCI Judo Room' },
    zh: { title: '校友柔道', slug: '校友柔道', schedule: '每逢星期天: 12:00 PM – 1:30 PM', venue: '华中柔道室' },
  },
]

// Redirects imported from WordPress that send a live activity URL to a different page
const BAD_REDIRECTS = ['/badminton', '/taiji-class', '/han-mo-yuan-calligraphy-group', '/hwa-chong-voices']
// An English-only copy of the Saturday Calligraphy Group post
const DUPLICATE = { wpId: 2168, to: '/saturday-calligraphy-group' }

/** A Lexical paragraph, with email addresses as mailto links */
function paragraph(text: string) {
  const children = text.split(/([\w.+-]+@[\w-]+\.[\w.-]+)/g).filter(Boolean).map((part) =>
    /@/.test(part)
      ? {
          type: 'link',
          version: 3,
          format: '',
          indent: 0,
          direction: 'ltr',
          fields: { linkType: 'custom', url: `mailto:${part}`, newTab: false },
          children: [{ type: 'text', version: 1, text: part, format: 0, mode: 'normal', style: '', detail: 0 }],
        }
      : { type: 'text', version: 1, text: part, format: 0, mode: 'normal', style: '', detail: 0 },
  )
  return {
    root: {
      type: 'root',
      version: 1,
      format: '',
      indent: 0,
      direction: 'ltr',
      children: [{ type: 'paragraph', version: 1, format: '', indent: 0, direction: 'ltr', textFormat: 0, children }],
    },
  }
}

async function readSource(source: string, file: string): Promise<Buffer> {
  if (/^https?:/.test(source)) {
    const res = await fetch(`${source}/${file}`)
    if (!res.ok) throw new Error(`${source}/${file} returned ${res.status}`)
    return Buffer.from(await res.arrayBuffer())
  }
  return fs.readFile(path.join(source, file))
}

export async function seedActivities(
  payload: Payload,
  source = 'https://www.hcalumni.sg/wp-content/uploads',
): Promise<{ done: boolean; message: string; failed: string[] }> {
  const failed: string[] = []
  const notes: string[] = []

  const category = async (slug: string) =>
    (await payload.find({ collection: 'categories', where: { slug: { equals: slug } }, limit: 1, depth: 0 })).docs[0]?.id
  const [activitiesId, sportsId, artsId] = await Promise.all([category('activities'), category('sports'), category('arts')])
  if (!activitiesId || !sportsId || !artsId) throw new Error('activities, sports or arts category missing')

  let updated = 0
  let images = 0
  for (const a of ACTIVITIES) {
    try {
      const post = (await payload.find({ collection: 'posts', where: { wpId: { equals: a.wpId } }, limit: 1, depth: 0, locale: 'en' })).docs[0]
      if (!post) throw new Error('post not found')

      let media = (await payload.find({ collection: 'media', where: { wpFile: { equals: a.banner } }, limit: 1, depth: 0 })).docs[0]
      if (!media) {
        const data = await readSource(source, a.banner)
        const zhTitle = (await payload.findByID({ collection: 'posts', id: post.id, locale: 'zh', depth: 0 })).title
        media = await payload.create({
          collection: 'media',
          data: { alt: post.title || zhTitle, wpFile: a.banner },
          file: { data, mimetype: 'image/png', name: path.basename(a.banner), size: data.length },
          context: ctx(),
        })
        images++
      }

      for (const locale of ['en', 'zh'] as const) {
        const d = a[locale]
        if (!d) continue
        await payload.update({
          collection: 'posts',
          id: post.id,
          locale,
          data: {
            heroImage: media.id,
            activity: { schedule: d.schedule || null, venue: d.venue || null },
            content: paragraph(d.note || (locale === 'en' ? ASK_EN : ASK_ZH)) as never,
            _status: 'published',
          },
          context: ctx(),
        })
      }
      updated++
    } catch (err) {
      failed.push(`${a.wpId}: ${(err as Error).message}`)
    }
  }

  // New activities: create once, keep schedules current on re-runs
  let created = 0
  for (const n of NEW_ACTIVITIES) {
    try {
      const photo = (await payload.find({ collection: 'media', where: { filename: { equals: n.photo } }, limit: 1, depth: 0 })).docs[0]
      const kindId = n.kind === 'sports' ? sportsId : artsId
      const shared = {
        heroImage: photo?.id ?? null,
        categories: [activitiesId, kindId],
        languages: ['en', 'zh'] as ('en' | 'zh')[],
        _status: 'published' as const,
      }
      let post = (await payload.find({ collection: 'posts', where: { slug: { equals: n.en.slug } }, limit: 1, depth: 0, locale: 'en' })).docs[0]
      if (!post) {
        post = await payload.create({
          collection: 'posts',
          locale: 'en',
          data: {
            ...shared,
            title: n.en.title,
            slug: n.en.slug,
            publishedAt: new Date().toISOString(),
            activity: { schedule: n.en.schedule, venue: n.en.venue },
            content: paragraph(ASK_EN) as never,
          },
          context: ctx(),
        })
        created++
      } else {
        await payload.update({
          collection: 'posts',
          id: post.id,
          locale: 'en',
          data: { ...shared, title: n.en.title, activity: { schedule: n.en.schedule, venue: n.en.venue } },
          context: ctx(),
        })
      }
      await payload.update({
        collection: 'posts',
        id: post.id,
        locale: 'zh',
        data: {
          ...shared,
          title: n.zh.title,
          slug: n.zh.slug,
          activity: { schedule: n.zh.schedule, venue: n.zh.venue },
          content: paragraph(ASK_ZH) as never,
        },
        context: ctx(),
      })
    } catch (err) {
      failed.push(`${n.en.slug}: ${(err as Error).message}`)
    }
  }
  notes.push(`${created} new activities created`)

  // Wrong redirects
  const bad = await payload.find({ collection: 'redirects', where: { from: { in: BAD_REDIRECTS } }, limit: 20, depth: 0 })
  for (const r of bad.docs) await payload.delete({ collection: 'redirects', id: r.id, context: ctx() })
  notes.push(`removed ${bad.docs.length} wrong redirects`)

  // Duplicate Saturday Calligraphy post: take it out of the lists and point its URL at the real one
  const dup = (await payload.find({ collection: 'posts', where: { wpId: { equals: DUPLICATE.wpId } }, limit: 1, depth: 0, locale: 'en' })).docs[0]
  if (dup) {
    await payload.update({ collection: 'posts', id: dup.id, locale: 'en', data: { categories: [] }, context: ctx() })
    const from = `/${dup.slug}`
    const exists = (await payload.find({ collection: 'redirects', where: { from: { equals: from } }, limit: 1 })).docs[0]
    if (!exists) {
      await payload.create({ collection: 'redirects', data: { from, to: { type: 'custom', url: DUPLICATE.to } }, context: ctx() })
    }
    notes.push(`retired duplicate ${from}`)
  }

  // The Activities page
  const page = (await payload.find({ collection: 'pages', where: { slug: { equals: 'activities' } }, limit: 1, depth: 0, locale: 'en' })).docs[0]
  if (!page) throw new Error('activities page missing')
  const joinPage = (await payload.find({ collection: 'pages', where: { slug: { equals: 'join-us' } }, limit: 1, depth: 0, locale: 'en' })).docs[0]
  const join = (label: string) =>
    joinPage
      ? { type: 'reference' as const, label, reference: { relationTo: 'pages' as const, value: joinPage.id } }
      : { type: 'custom' as const, label, url: '#' }
  const layouts = {
    en: [
      {
        blockType: 'activityList',
        intro:
          'We organise a whole range of activities, from cultural, sports, to social. Join us, learn a new thing or two, make new friends or rekindle old friendship!',
        groups: [
          { title: 'Sports', category: sportsId },
          { title: 'Arts and culture', category: artsId },
        ],
        contact: 'To join an activity or ask about it, email admin@hcalumni.sg.',
      },
      { blockType: 'ctaBand', heading: 'Want to take part in our exclusive activities?\nSign up here to be a member!', link: join('Become A Member') },
    ],
    zh: [
      {
        blockType: 'activityList',
        intro:
          '我们按期组织推出一系列的活动，除提供平台让旧友联谊，也希望大家有机会认识新朋友。除了康乐活动，也有学习课程等，内容题材涵盖多方面，从社会人文，到体育等。欢迎大家前来参加！',
        groups: [
          { title: '体育', category: sportsId },
          { title: '艺术', category: artsId },
        ],
        contact: '如欲参加或询问任何活动，请电邮 admin@hcalumni.sg。',
      },
      { blockType: 'ctaBand', heading: '想参加我们的活动？\n欢迎加入成为会员！', link: join('加入我们') },
    ],
  }
  for (const locale of ['en', 'zh'] as const) {
    await payload.update({
      collection: 'pages',
      id: page.id,
      locale,
      data: { layout: layouts[locale] as never, _status: 'published' },
      context: ctx(),
    })
  }

  return {
    done: failed.length === 0,
    message: `Activities: ${updated} posts updated, ${images} banners imported, ${notes.join(', ')}, page rebuilt`,
    failed,
  }
}
