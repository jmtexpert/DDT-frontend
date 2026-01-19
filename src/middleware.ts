import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(req: NextRequest) {
  const accessToken = req.cookies.get('dat');
  const refreshToken = req.cookies.get('drt');
  const { pathname } = req.nextUrl;

  const isRegisterRoute = pathname.startsWith('/register');
  const isAuthRoute = pathname === '/login' || pathname === '/signup';

  // 🔒 Not logged in → trying to access register/*
  if (!accessToken && !refreshToken && isRegisterRoute) {
    return NextResponse.redirect(new URL('/login', req.url));
  }

  // 🔐 Logged-in user → trying to access login/signup
  if ((accessToken || refreshToken) && isAuthRoute) {
    return NextResponse.redirect(new URL('/dashboard', req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/login', '/signup', '/register/:path*'],
};
