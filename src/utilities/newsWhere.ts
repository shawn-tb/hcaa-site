import type { Payload, Where } from 'payload'

import type { Locale } from '@/i18n/config'

/** Posts that count as news in the visitor's language */
export async function newsWhere(_payload: Payload, locale: Locale): Promise<Where> {
  return { languages: { contains: locale } }
}
