import { updateSession } from '@/utils/supabase/middleware'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  const result = await updateSession(request)

  // If IP was rejected, updateSession returns a 403 response directly
  if (result.supabaseResponse && result.supabaseResponse.status === 403) {
    return result.supabaseResponse;
  }

  const { supabaseResponse, user, userRole } = result as any;
  const path = request.nextUrl.pathname;

  // Paths that don't need auth
  if (path === '/login' || path.startsWith('/api') || path.startsWith('/_next') || path === '/favicon.ico' || path === '/') {
    return supabaseResponse;
  }

  // Not logged in -> Redirect to login
  if (!user) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  // Role Based Access Control
  if (path.startsWith('/admin') && userRole !== 'super_admin') {
    return NextResponse.redirect(new URL('/', request.url))
  }

  if (path.startsWith('/wfm') && !['super_admin', 'wfm_manager'].includes(userRole)) {
    return NextResponse.redirect(new URL('/', request.url))
  }

  if (path.startsWith('/team')) {
    if (userRole === 'super_admin') return supabaseResponse;

    const team = path.split('/')[2];
    if (team === 'database' && userRole !== 'database') return NextResponse.redirect(new URL('/', request.url));
    if (team === 'scrub' && userRole !== 'scrubbing') return NextResponse.redirect(new URL('/', request.url));
    if (team === 'tv' && userRole !== 'tv') return NextResponse.redirect(new URL('/', request.url));
    if (team === 'qc' && userRole !== 'qc') return NextResponse.redirect(new URL('/', request.url));
    if (team === 'delivery' && userRole !== 'delivery') return NextResponse.redirect(new URL('/', request.url));
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * Feel free to modify this pattern to include more paths.
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
