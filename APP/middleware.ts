import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const token = request.cookies.get('token')?.value;
  const { pathname } = request.nextUrl;

  // Токен считается валидным только если он длиннее 20 символов (реальный JWT всегда длинный)
  const hasValidToken = !!token && token.length > 20;

  if (pathname === '/' && !hasValidToken) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  if (pathname === '/login' && hasValidToken) {
    return NextResponse.redirect(new URL('/', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/', '/login'],
};