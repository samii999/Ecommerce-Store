import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export async function proxy(request: NextRequest) {
  console.log('🔐 PROXY:', request.nextUrl.pathname)
  
  const path = request.nextUrl.pathname
  const isAdminRoute = path.startsWith('/admin')
  const isLoginPage = path === '/admin/login'

  if (isAdminRoute && !isLoginPage) {
    console.log('🚫 Redirect to login from:', path)
    return NextResponse.redirect(new URL('/admin/login', request.url))
  }

  console.log('✅ Allow:', path)
  return NextResponse.next()
}

export const config = {
  matcher: ['/admin/:path*']
}
