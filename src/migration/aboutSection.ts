import fs from 'fs/promises'
import path from 'path'
import type { Payload } from 'payload'
import sharp from 'sharp'
import { BlobNotFoundError, head, put } from '@vercel/blob'

import profiles from './data/council-profiles.json'

/**
 * Rebuilds the About section pages (About, Advisors, Council, Honorary
 * Presidents, Past Presidents) with the Pillars and People blocks, in English
 * and Chinese. All names, roles and texts come from the WordPress pages.
 * Re-running it resets those five pages to this content.
 */

// A new object per call: Payload hooks keep state on req.context, so a shared
// object would carry one call's upload state into the next.
const ctx = () => ({ disableRevalidate: true })

/** "YEO YEW SWEE" -> "Yeo Yew Swee" */
const title = (s: string) => s.toLowerCase().replace(/(^|[\s-])(\p{L})/gu, (_, a, b) => a + b.toUpperCase())

// [Chinese name, English name] as listed on the Advisors page
const ADVISORS: { en: string; zh: string; people: [string, string][] }[] = [
  {
    en: 'Honorary Presidents',
    zh: '名誉会长',
    people: [
      ['杨有瑞', 'YEO YEW SWEE'],
      ['吴定基', 'GOH TENG KEE'],
      ['黄世荣', 'NG SOY NG'],
      ['王勇城', 'ONG ENG CHANG'],
      ['黄龙金', 'NG LENG KIM'],
    ],
  },
  {
    en: 'Advisors',
    zh: '顾问',
    people: [
      ['谢南极', 'SIA NAM CHIE'],
      ['李白彬', 'LEE PECK PING'],
      ['李美霖', 'LINDA LEE'],
      ['黄俊仁', 'NG CHUN LIN'],
      ['戴伟雄', 'TAI WEI SHYONG'],
      ['蔡奕文', 'CHUA AIK BOON'],
    ],
  },
  {
    en: 'Legal Advisors',
    zh: '法律顾问',
    people: [
      ['黄锦西', 'UNG GIM SEI'],
      ['李德龙', 'LEE TECK LENG'],
      ['王大忠', 'DESMOND ONG'],
    ],
  },
  { en: 'Editorial Advisor', zh: '编辑顾问', people: [['吕纪葆', 'LOO KEE POW']] },
]

// Honorary Presidents page. WordPress listed four; Ng Leng Kim added to match the
// Advisors page (he became Honorary President after his term ended in 2024).
const HONORARY: [string, string][] = [
  ['杨有瑞', 'YEO YEW SWEE'],
  ['吴定基', 'GOH TENG KEE'],
  ['黄世荣', 'NG SOY NG'],
  ['王勇诚', 'ONG ENG CHANG'],
  ['黄龙金', 'NG LENG KIM'],
]

type Profile = {
  en: { schools: string[]; bio: string }
  zh: { schools: string[]; bio: string }
  original?: { file: string; box: [number, number, number, number] }
}
// Council write-ups from the WordPress popups, keyed by portrait file name
const PROFILES = profiles as unknown as Record<string, Profile>
const profileOf = (photoFile: string) => PROFILES[photoFile.split('/').pop() || '']

// Presidents - Past and Present, newest first
const PRESIDENTS: [string, string][] = [
  ['谢明聪', '2024 – present'],
  ['黄龙金', '2016 – 2024'],
  ['王勇诚', '2008 – 2016'],
  ['黄世荣', '2002 – 2008'],
  ['吴定基', '1998 – 2002'],
  ['杨有瑞', '1996 – 1998'],
  ['庄昇俦', '1986 – 1996'],
  ['王声泽', '1982 – 1985'],
  ['陈龙得', '1960 – 1982'],
  ['黄桂森', '1957 – 1959'],
  ['陈龙得', '1956'],
  ['李文炯', '1954 – 1955'],
  ['王吉德', '1952 – 1953'],
  ['吴赝宜', '1949 – 1951'],
  ['陈焕居', '1948'],
  ['黄钟国', '1946 – 1947'],
  ['未详', '1931 – 1945'],
  ['王盛治', '1930'],
  ['廖南星', '1926 – 1929'],
  ['蔡景荣', '1925'],
  ['颜克敬', '1923 – 1924'],
]

// English names where the site records them (honorary presidents and the current president)
const PRESIDENT_EN: Record<string, string> = {
  谢明聪: 'Chia Min Chong',
  ...Object.fromEntries(HONORARY.map(([zh, en]) => [zh, title(en)])),
}

// Council 2024-2027: photo, English role, English name, Chinese role, Chinese name
const COUNCIL: [string, string, string, string, string][] = [
  ['2024/09/DCS_032-2.jpg', 'President', 'Chia Min Chong', '会长', '谢明聪'],
  ['2024/09/DCS_011-1.jpg', 'Deputy President', 'Cheng Yiina', '副会长', '郑苡娜'],
  ['2024/09/DCS_034-1.jpg', 'Deputy President', 'Marinda Teo', '副会长', '张慧仪'],
  ['2024/09/DCS_037-1.jpg', 'Deputy President', 'Lee Rong Hwai', '副会长', '李萦怀'],
  ['2024/09/DCS_030-1.jpg', 'Deputy President', 'Tan Fu-Hwa', '副会长', '谭富华'],
  ['2024/09/DCS_003-1.jpg', 'Secretary General', 'Ng Shih Boon', '秘书长', '黄仕文'],
  ['2024/09/DCS_038-1.jpg', 'Deputy Secretary General', 'Wong Quee Quee Jeffrey', '副秘书长', '黄贵贵'],
  ['2024/09/DCS_019-1.jpg', 'Deputy Secretary General', 'Lim Wei Sheng, Shawn', '副秘书长', '林伟胜'],
  ['2024/09/DCS_010-1.jpg', 'Treasurer', 'Tay Thuan Teck', '财政', '郑传德'],
  ['2024/09/DCS_002-1.jpg', 'Assistant Treasurer', 'Tan Chan Wee Damian', '副财政', '陈赞威'],
  ['2024/09/DCS_024-1.jpg', 'Member', 'Lucas Jiang', '理事', '蒋晓峰'],
  ['2024/09/DCS_018-2.jpg', 'Member', 'Goh Hui Min', '理事', '吴慧敏'],
  ['2024/09/DCS_048-1.jpg', 'Member', 'Goh Chun Kiat', '理事', '吴俊杰'],
  ['2024/09/DCS_047-1.jpg', 'Member', 'Lim Ai Teng', '理事', '林瑷婷'],
  ['2024/09/DCS_016-2.jpg', 'Member', 'Song Yu Min, Andrea', '理事', '宋宇旻'],
  ['2024/09/DCS_021-1.jpg', 'Member', 'Tommi Huang JunYao', '理事', '黄俊耀'],
  ['2024/09/DCS_040-1.jpg', 'Member', 'Yeo Jing Ping', '理事', '杨静萍'],
  ['2024/09/DCS_007-1.jpg', 'Member', 'Goh Mou Lih', '理事', '吴茂利'],
  ['2024/09/DCS_051.jpg', 'Member', 'Chew Phak Heng', '理事', '周发兴'],
  ['2024/09/DCS_014-1.jpg', 'Member', 'Zhu XiaoTong', '理事', '朱晓彤'],
  ['2024/09/DCS_042-2.jpg', 'Member', 'Tan Kim Leng', '理事', '陈金龙'],
  ['2024/09/DCS_025-1.jpg', 'Member', 'Soh Yi Da', '理事', '苏奕达'],
  ['2024/09/IMG_2615-1.jpg', 'Member', 'Quek Lih Shyrn (Henry)', '理事', '郭俐贤'],
  ['2024/09/sm.jpeg', 'Member', 'Lim Siang Meng', '理事', '林向明'],
]

export async function seedAbout(payload: Payload): Promise<{ done: boolean; message: string }> {
  const mediaId = async (file: string) =>
    (await payload.find({ collection: 'media', where: { wpFile: { equals: file } }, limit: 1, depth: 0 })).docs[0]?.id
  const pageId = async (slug: string) =>
    (await payload.find({ collection: 'pages', where: { slug: { equals: slug } }, locale: 'en', limit: 1, depth: 0, draft: true })).docs[0]?.id

  const ids = {
    about: await pageId('about'),
    advisors: await pageId('advisors'),
    council: await pageId('council-2024-2027'),
    honorary: await pageId('honorary-presidents'),
    presidents: await pageId('past-presidents'),
    join: await pageId('join-us'),
  }
  const missing = Object.entries(ids).filter(([, v]) => !v).map(([k]) => k)
  if (missing.length) return { done: false, message: `Pages not found: ${missing.join(', ')}` }

  const panorama = await mediaId('2018/04/hwa-chong-panorama-scaled.jpg')
  const photos = await Promise.all(COUNCIL.map((c) => mediaId(c[0])))
  const join = (label: string) => ({ type: 'reference', reference: { relationTo: 'pages', value: ids.join }, label })

  const layouts: Record<string, { en: unknown[]; zh: unknown[] }> = {
    about: {
      en: [
        ...(panorama ? [{ blockType: 'heroBanner', image: panorama, height: 'medium', focus: 'center', heading: 'About Us' }] : []),
        {
          blockType: 'pillars',
          quote: 'Every successful individual knows that his or her achievement depends on a community of persons working together.',
          heading: 'Our Mission',
          lead: 'We are one of the largest alumni associations in Singapore. We endeavour to bond and drive relationship and interaction among all in the Hwa Chong family.',
          items: [
            { text: 'To foster close relationship and active interaction among all members of the Association and students and staff of the Schools (Hwa Chong Institution and Hwa Chong International School)' },
            { text: 'To provide assistance in the development of the Schools' },
            { text: 'To organise academic, cultural, sports, social and recreational activities' },
            { text: 'To promote and support community service and activities that will benefit the general community in Singapore at large' },
          ],
        },
        { blockType: 'ctaBand', heading: 'Want to take part in our exclusive activities?\nSign up here to be a member!', link: join('Become A Member') },
      ],
      zh: [
        ...(panorama ? [{ blockType: 'heroBanner', image: panorama, height: 'medium', focus: 'center', heading: '关于我们' }] : []),
        {
          blockType: 'pillars',
          quote: 'Every successful individual knows that his or her achievement depends on a community of persons working together.',
          heading: '我们办会的理念方针',
          lead: '我们是新加坡国内最大的校友会组织之一。我们致力于增进华中大家庭的感情及建立推广成员之间的互动。',
          items: [
            { text: '促进会员与母校 (包括华侨中学，前华中初级学院和华中国际学校)的联系' },
            { text: '关心及辅助母校的发展' },
            { text: '开展学术，文化，体育及康乐活动' },
            { text: '提倡与支持惠及社会民生的各种活动' },
          ],
        },
        { blockType: 'ctaBand', heading: '不想错过只限会员参加的活动吧？\n那就点击这里，加入我们！', link: join('会员申请') },
      ],
    },
    advisors: {
      en: [
        {
          blockType: 'people',
          style: 'names',
          groups: ADVISORS.map((g) => ({ title: g.en, people: g.people.map(([zh, en]) => ({ name: title(en), altName: zh })) })),
        },
      ],
      zh: [
        {
          blockType: 'people',
          style: 'names',
          groups: ADVISORS.map((g) => ({ title: g.zh, people: g.people.map(([zh, en]) => ({ name: zh, altName: title(en) })) })),
        },
      ],
    },
    honorary: {
      en: [{ blockType: 'people', style: 'names', groups: [{ people: HONORARY.map(([zh, en]) => ({ name: title(en), altName: zh })) }] }],
      zh: [{ blockType: 'people', style: 'names', groups: [{ people: HONORARY.map(([zh, en]) => ({ name: zh, altName: title(en) })) }] }],
    },
    presidents: {
      en: [
        {
          blockType: 'people',
          style: 'timeline',
          groups: [
            {
              people: PRESIDENTS.map(([zh, years], i) => {
                const en = PRESIDENT_EN[zh]
                return {
                  name: zh === '未详' ? 'Not recorded' : en || zh,
                  altName: en ? zh : undefined,
                  detail: years,
                  ...(i === 0 ? { role: 'President', photo: photos[0] } : {}),
                }
              }),
            },
          ],
        },
      ],
      zh: [
        {
          blockType: 'people',
          style: 'timeline',
          groups: [
            {
              people: PRESIDENTS.map(([zh, years], i) => ({
                name: zh,
                altName: PRESIDENT_EN[zh],
                detail: years.replace('present', '至今'),
                ...(i === 0 ? { role: '会长', photo: photos[0] } : {}),
              })),
            },
          ],
        },
      ],
    },
    council: {
      en: [
        {
          blockType: 'people',
          style: 'portraits',
          intro: 'Term 2024 – 2027',
          groups: [
            {
              people: COUNCIL.map((c, i) => ({
                role: c[1],
                name: c[2],
                altName: c[4],
                photo: photos[i],
                schools: profileOf(c[0])?.en.schools.join('\n'),
                bio: profileOf(c[0])?.en.bio,
              })),
            },
          ],
        },
      ],
      zh: [
        {
          blockType: 'people',
          style: 'portraits',
          intro: '任期 2024 – 2027',
          groups: [
            {
              people: COUNCIL.map((c, i) => ({
                role: c[3],
                name: c[4],
                altName: c[2],
                photo: photos[i],
                schools: profileOf(c[0])?.zh.schools.join('\n'),
                bio: profileOf(c[0])?.zh.bio,
              })),
            },
          ],
        },
      ],
    },
  }

  const done: string[] = []
  for (const [key, layout] of Object.entries(layouts)) {
    const id = ids[key as keyof typeof ids]!
    for (const locale of ['en', 'zh'] as const) {
      await payload.update({
        collection: 'pages',
        id,
        locale,
        data: { _status: 'published', hero: { type: 'none' }, layout: layout[locale] } as never,
        context: ctx(),
      })
    }
    done.push(key)
  }
  return { done: true, message: `About section rebuilt: ${done.join(', ')}; ${photos.filter(Boolean).length}/24 council photos found` }
}

/**
 * Replaces the small council portraits (138x207 on WordPress) with sharp
 * 800x1200 versions cut from the full-size originals, using the same framing
 * as the small ones. `source` is the uploads URL of the live site, or a local
 * uploads folder. Portraits without a larger original are left as they are.
 */
export async function sharpenCouncilPhotos(
  payload: Payload,
  source = 'https://www.hcalumni.sg/wp-content/uploads',
): Promise<{ done: boolean; message: string; failed: string[] }> {
  let replaced = 0
  const failed: string[] = []
  for (const [photoFile] of COUNCIL) {
    const original = profileOf(photoFile)?.original
    if (!original) continue
    try {
      const doc = (await payload.find({ collection: 'media', where: { wpFile: { equals: photoFile } }, limit: 1, depth: 0 })).docs[0]
      if (!doc) throw new Error('media record not found')
      if ((doc.width || 0) >= 800) continue // already sharpened
      const input = /^https?:/.test(source)
        ? Buffer.from(await (await fetchOk(`${source}/${original.file}`)).arrayBuffer())
        : await fs.readFile(path.join(source, original.file))
      const [left, top, width, height] = original.box
      const data = await sharp(input)
        .extract({ left, top, width, height })
        .resize(800, 1200, { fit: 'cover' })
        .jpeg({ quality: 86, mozjpeg: true })
        .toBuffer()
      const name = path.basename(photoFile).replace(/\.[a-z]+$/i, '') + '-portrait.jpg'
      await payload.update({
        collection: 'media',
        id: doc.id,
        data: {},
        file: { data, mimetype: 'image/jpeg', name, size: data.length },
        overwriteExistingFiles: true,
        context: ctx(),
      })
      replaced++
    } catch (err) {
      failed.push(`${photoFile}: ${(err as Error).message}`)
    }
  }
  return { done: failed.length === 0, message: `Sharpened ${replaced} council portraits`, failed }
}

async function fetchOk(url: string) {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`${url} returned ${res.status}`)
  return res
}

/**
 * Checks every council portrait (and its resized copies) in Vercel Blob and
 * writes any missing file straight to Blob, rebuilt from the full-size
 * original. Returns what was missing, for diagnosis.
 */
export async function restoreCouncilPortraits(
  payload: Payload,
  source = 'https://www.hcalumni.sg/wp-content/uploads',
): Promise<{ checked: number; missing: string[]; restored: string[]; failed: string[] }> {
  const token = process.env.BLOB_READ_WRITE_TOKEN
  const base = 'https://gavd4tmrcfvfbahn.public.blob.vercel-storage.com'
  const exists = async (name: string) => {
    try {
      await head(`${base}/${encodeURIComponent(name)}`, { token })
      return true
    } catch (err) {
      if (err instanceof BlobNotFoundError) return false
      throw err
    }
  }
  const missing: string[] = []
  const restored: string[] = []
  const failed: string[] = []
  let checked = 0
  for (const [photoFile] of COUNCIL) {
    const original = profileOf(photoFile)?.original
    if (!original) continue
    try {
      const doc = (await payload.find({ collection: 'media', where: { wpFile: { equals: photoFile } }, limit: 1, depth: 0 })).docs[0]
      if (!doc?.filename) throw new Error('media record not found')
      const files: { name: string; width: number; height: number }[] = [
        { name: doc.filename, width: doc.width || 800, height: doc.height || 1200 },
        ...Object.values(doc.sizes || {}).flatMap((s) =>
          s && typeof s === 'object' && 'filename' in s && s.filename && s.width && s.height
            ? [{ name: s.filename as string, width: s.width as number, height: s.height as number }]
            : [],
        ),
      ]
      const absent = []
      for (const f of files) {
        checked++
        if (!(await exists(f.name))) absent.push(f)
      }
      if (!absent.length) continue
      missing.push(...absent.map((f) => f.name))
      const input = Buffer.from(await (await fetchOk(`${source}/${original.file}`)).arrayBuffer())
      const [left, top, width, height] = original.box
      const master = await sharp(input).extract({ left, top, width, height }).resize(800, 1200, { fit: 'cover' }).toBuffer()
      for (const f of absent) {
        const data = await sharp(master)
          .resize(f.width, f.height, { fit: 'cover', position: 'centre' })
          .jpeg({ quality: 86, mozjpeg: true })
          .toBuffer()
        await put(f.name, data, { access: 'public', token, addRandomSuffix: false, allowOverwrite: true, contentType: 'image/jpeg' })
        restored.push(f.name)
      }
    } catch (err) {
      failed.push(`${photoFile}: ${(err as Error).message}`)
    }
  }
  return { checked, missing, restored, failed }
}
