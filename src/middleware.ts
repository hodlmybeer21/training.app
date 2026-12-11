import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import { isAdminEmail } from '@/lib/admin'

// Next 16 prefers proxy.ts for this file, but middleware.ts still works (with a
// deprecation note). It stays as middleware.ts on purpose: OpenNext's Cloudflare
// adapter fully supports this edge middleware, while its proxy.ts (Node.js
// middleware) support is still marked experimental. Rename once that is stable.

// The markdown body is inlined at build time. The Edge Runtime cannot read
// the filesystem, and the file is static, so there is nothing to gain from
// reading it per request anyway.
import { HOME_MARKDOWN } from '@/lib/home-markdown'

/**
 * True when the client prefers markdown over HTML.
 *
 * A client that sends `Accept: text/markdown, text/html;q=0.5` wants the page
 * as text it can read without parsing markup. We only serve markdown when it
 * is actually the preferred representation.
 */
function prefersMarkdown(req: NextRequest): boolean {
  const accept = req.headers.get('accept') || ''
  if (!accept) return false
  const parts = accept.split(',').map((p) => {
    const [type, ...params] = p.split(';').map((s) => s.trim())
    let q = 1
    for (const param of params) {
      if (param.startsWith('q=')) {
        const parsed = Number(param.slice(2))
        if (!Number.isNaN(parsed)) q = parsed
      }
    }
    return { type, q }
  })
  const md = parts.find((p) => p.type === 'text/markdown' || p.type === 'text/x-markdown')
  const html = parts.find((p) => p.type === 'text/html' || p.type === '*/*')
  if (!md || md.q <= 0) return false
  return !html || md.q > html.q
}

export async function middleware(req: NextRequest) {
  // Markdown negotiation for the home page. Served before the auth path
  // because the home page is public. Vary: Accept so a shared cache never
  // serves one representation in place of the other.
  if (req.nextUrl.pathname === '/' && prefersMarkdown(req)) {
    if (HOME_MARKDOWN) {
      return new NextResponse(HOME_MARKDOWN, {
        status: 200,
        headers: {
          'Content-Type': 'text/markdown; charset=utf-8',
          Vary: 'Accept',
          'Cache-Control': 'public, max-age=300',
        },
      })
    }
  }

  let supabaseResponse = NextResponse.next({ request: req })

  // Validate env vars exist before creating Supabase client
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!supabaseUrl || !supabaseKey) {
    console.error('Middleware: Missing Supabase env vars', { hasUrl: !!supabaseUrl, hasKey: !!supabaseKey })
    return NextResponse.next({ request: req })
  }

  const supabase = createServerClient(
    supabaseUrl,
    supabaseKey,
    {
      cookies: {
        getAll() {
          return req.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => req.cookies.set(name, value))
          supabaseResponse = NextResponse.next({ request: req })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  let user: { id: string; email?: string } | null = null
  try {
    const { data: { user: u } } = await supabase.auth.getUser()
    user = u
  } catch(e) {
    console.error('Middleware: getUser failed:', e)
  }
  const path = req.nextUrl.pathname

  if (!user && path.startsWith('/dashboard')) {
    return NextResponse.redirect(new URL('/login', req.url))
  }

  if (user && path === '/login') {
    return NextResponse.redirect(new URL('/dashboard', req.url))
  }

  if (!user) return supabaseResponse

  const userId = user.id
  const userEmail = user.email ?? null

  if (path.startsWith('/dashboard')) {
    // Admin page: only emails listed in ADMIN_EMAILS (same rule as /api/admin)
    if (path === '/dashboard/admin' || path === '/dashboard/admin/') {
      if (!isAdminEmail(userEmail)) {
        return NextResponse.redirect(new URL('/dashboard', req.url))
      }
    }

    // Manager "My Team" page: manager or admin only
    if (path === '/dashboard/manager' || path === '/dashboard/manager/') {
      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', userId)
        .single()

      if (profile?.role !== 'manager' && profile?.role !== 'admin') {
        return NextResponse.redirect(new URL('/dashboard', req.url))
      }
    }
  }

  return supabaseResponse
}

export const config = {
  // The home page is included so markdown negotiation applies to it. Static
  // assets are excluded so they are served straight from the CDN.
  matcher: ['/', '/dashboard/:path*', '/login'],
}
