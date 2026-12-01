import { NextResponse, type NextRequest } from 'next/server';
import { canAccess } from '@/lib/auth/roles';
import type { Role } from '@/types';

const COOKIE = process.env.SESSION_COOKIE_NAME ?? 'adclub_session';

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  // TODO: verify a signed session token instead of reading a raw role.
  const role = (req.cookies.get(COOKIE)?.value as Role | undefined) ?? null;

  if (!canAccess(role, pathname)) {
    const url = req.nextUrl.clone();
    url.pathname = '/login';
    url.searchParams.set('next', pathname);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = { matcher: ['/member/:path*', '/admin/:path*'] };
