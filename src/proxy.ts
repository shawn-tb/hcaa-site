import { NextResponse, type NextRequest } from 'next/server'

/**
 * English URLs have no prefix (/about), Chinese ones start with /zh (/zh/关于我们).
 * Internally every page route lives under app/(frontend)/[locale], so unprefixed
 * paths are rewritten to /en/... . Old WordPress links (?lang=zh-hans and
 * /posts/slug) are redirected permanently.
 */
export function proxy(req: NextRequest) {
  const url = req.nextUrl
  const { pathname } = url

  // Old WPML language parameter
  if (url.searchParams.get('lang') === 'zh-hans') {
    const target = url.clone()
    target.searchParams.delete('lang')
    target.pathname = pathname === '/' ? '/zh' : `/zh${pathname.replace(/\/$/, '')}`
    return NextResponse.redirect(target, 308)
  }

  // /en/... is the internal form only
  if (pathname === '/en' || pathname.startsWith('/en/')) {
    const target = url.clone()
    target.pathname = pathname.slice(3) || '/'
    return NextResponse.redirect(target, 308)
  }

  // WordPress used trailing slashes
  if (pathname.length > 1 && pathname.endsWith('/')) {
    const target = url.clone()
    target.pathname = pathname.replace(/\/+$/, '')
    return NextResponse.redirect(target, 308)
  }

  if (pathname === '/zh' || pathname.startsWith('/zh/')) return NextResponse.next()

  const target = url.clone()
  target.pathname = `/en${pathname === '/' ? '' : pathname}`
  return NextResponse.rewrite(target)
}

export const config = {
  // Skip Payload admin and API, Next internals, preview routes, sitemaps and files
  matcher: ['/((?!admin|api|_next|next|media|.*\\..*).*)'],
}
