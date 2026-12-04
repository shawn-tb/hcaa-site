import type { Locale } from '@/i18n/config'

/** "October 15, 2026" / "2026年10月15日", in Singapore time like the old site */
export function formatPostDate(value: string | null | undefined, locale: Locale, withTime = false) {
  if (!value) return ''
  const d = new Date(value)
  const date = new Intl.DateTimeFormat(locale === 'zh' ? 'zh-CN' : 'en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'Asia/Singapore',
  }).format(d)
  if (!withTime) return date
  const time = new Intl.DateTimeFormat(locale === 'zh' ? 'zh-CN' : 'en-US', {
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'Asia/Singapore',
  }).format(d)
  return `${date} - ${time.toLowerCase()}`
}
