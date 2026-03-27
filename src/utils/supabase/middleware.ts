import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const {
    data: { user },
  } = await supabase.auth.getUser()

  let userRole = null;
  if (user) {
    const { data: roleData } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', user.id)
      .single();
    if (roleData) {
      userRole = roleData.role;
    }
  }

  // IP Restriction Check
  const ip = request.ip || request.headers.get('x-forwarded-for') || '127.0.0.1';
  // Note: Only query active allowed_ips if there are any actively configured
  // If no active IPs exist, assume system is open (or alternatively closed).
  // Implementation assumes some IPs must exist to restrict.
  const { data: allowedIps } = await supabase
    .from('allowed_ips')
    .select('ip_address')
    .eq('is_active', true);
    
  if (allowedIps && allowedIps.length > 0) {
    const isAllowed = allowedIps.some(record => record.ip_address === ip);
    if (!isAllowed) {
      // Return 403 Forbidden
      return { 
        supabaseResponse: new NextResponse('403 Forbidden - IP Restricted', { status: 403 }), 
        user, 
        userRole 
      };
    }
  }

  return { supabaseResponse, user, userRole }
}
