import type { Payload } from 'payload'

/** Contact Us page, from the WordPress page's details. Safe to re-run. */
const ADDRESS = '681 Bukit Timah Road #02-01\nSingapore 269782'
const MAP = '681 Bukit Timah Road, Singapore 269782'

const LAYOUT = {
  en: [
    {
      blockType: 'contact',
      intro: 'Have a question? Drop us an email, give us a call or send us a WhatsApp message.',
      channels: [
        { kind: 'email', label: 'Email', value: 'admin@hcalumni.sg' },
        { kind: 'phone', label: 'Phone', value: '+65 6466 4180' },
        { kind: 'whatsapp', label: 'WhatsApp or SMS', value: '+65 9723 9579' },
      ],
      address: ADDRESS,
      mapQuery: MAP,
      hours: [
        { days: 'Monday to Saturday', time: '10:00 AM – 6:00 PM' },
        { days: 'Sunday', time: '9:00 AM – 1:00 PM' },
      ],
    },
  ],
  zh: [
    {
      blockType: 'contact',
      intro: '如有任何疑问，欢迎随时联系！',
      channels: [
        { kind: 'email', label: '电邮', value: 'admin@hcalumni.sg' },
        { kind: 'phone', label: '电话', value: '+65 6466 4180' },
        { kind: 'whatsapp', label: 'SMS 短讯／WhatsApp', value: '+65 9723 9579' },
      ],
      address: ADDRESS,
      mapQuery: MAP,
      hours: [
        { days: '星期一至六', time: '早上10点 至 傍晚6点' },
        { days: '星期天', time: '早上9点 至 下午1点' },
      ],
    },
  ],
}

export async function seedContact(payload: Payload) {
  const page = (
    await payload.find({ collection: 'pages', where: { slug: { equals: 'contact-information' } }, limit: 1, depth: 0, locale: 'en' })
  ).docs[0]
  if (!page) throw new Error('contact-information page missing')
  for (const locale of ['en', 'zh'] as const) {
    await payload.update({
      collection: 'pages',
      id: page.id,
      locale,
      data: { layout: LAYOUT[locale] as never, _status: 'published' },
      context: { disableRevalidate: true },
    })
  }
  return { done: true, message: `Contact page ${page.id} rebuilt in en and zh` }
}
