import { NextResponse, type NextRequest } from 'next/server';
import { portalFor } from '@/lib/auth/permissions';
import { verifySession } from '@/lib/auth/verify';
import { SESSION_COOKIE } from '@/lib/config/server';

/**
 * Turns visitors away from the portals before anything renders, so they get a
 * real redirect. `requireAdmin` / `requireMember` check again inside each page.
 */
export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const portal = portalFor(pathname);
  const user = await verifySession(req.cookies.get(SESSION_COOKIE)?.value);
  if (portal && user?.permissions.includes(portal.permission)) return NextResponse.next();

  const url = req.nextUrl.clone();
  url.pathname = '/login';
  url.search = '';
  url.searchParams.set('next', pathname);
  return NextResponse.redirect(url);
}

export const config = { matcher: ['/member/:path*', '/admin/:path*', '/cms-preview/:path*'] };
