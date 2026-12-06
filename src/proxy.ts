import createMiddleware from 'next-intl/middleware';
import { routing, supportedLanguages } from './i18n/routing';
import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { userProtectedRoutes, publicRoutes, adminProtectedRoutes, apiKeyRoutes } from './lib/middleware/protected';

const intlMiddleware = createMiddleware(routing);

function isValidInternalApiKey(request: NextRequest): boolean {
  const expectedKey = process.env.INTERNAL_API_SECRET;
  const providedKey = request.headers.get("x-internal-api-key");

  if (!expectedKey || !providedKey) {
    return false;
  }

  return providedKey === expectedKey;
}
function stripLocale(
  pathname: string,
  locales: readonly string[]
) {
  const localePattern = new RegExp(
    `^/(${locales.join('|')})(/|$)`
  );

  return pathname.replace(localePattern, '/');
}

export default async function proxy(request: NextRequest) {

  //console.log("================ MIDDLEWARE ==========");
  const { pathname } = request.nextUrl;

  // 1. Exclude API routes from intlMiddleware
  if (pathname.startsWith('/api/')) {
    const normalizedPath = pathname; // No locale stripping needed for API
    const check = (routes: string[]) => routes.some((route) => route.startsWith(normalizedPath));

    const token = await getToken({
      req: request,
      secret: process.env.NEXTAUTH_SECRET,
    });

    const isAuthorized = (routes: string[], requiredRole?: string) => {
      if (!check(routes)) return true;
      if (!token && !isValidInternalApiKey(request)) return false;
      if (requiredRole && token?.role !== requiredRole) return false;
      return true;
    };

    // Check Public
    if (check(publicRoutes)) return NextResponse.next();



    // Check User Protected
    if (!isAuthorized(userProtectedRoutes)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check Admin Protected or Internal key
    if (!isAuthorized(adminProtectedRoutes, 'ADMIN') || !isAuthorized(apiKeyRoutes)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    return NextResponse.next();
  }

  // 2. Handle localized pages
  const normalizedPath = stripLocale(pathname, supportedLanguages);
  //console.log({ pathname, normalizedPath });
  const check = (routes: string[]) => routes.some((route) => route.startsWith(normalizedPath));

  if (check(publicRoutes)) {
    return intlMiddleware(request);
  }

  const token = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET,
  });

  if (check(userProtectedRoutes)) {
    return token ? intlMiddleware(request) : NextResponse.redirect(new URL('/auth/signin', request.url));
  }

  if (check(adminProtectedRoutes)) {
    const isAdmin = token?.role === 'ADMIN';
    if (!token) return NextResponse.redirect(new URL('/auth/signin', request.url));
    if (!isAdmin) return NextResponse.redirect(new URL('/notfound', request.url));
    return intlMiddleware(request);
  }

  return intlMiddleware(request);
}

export const config = {
  matcher: [
    // pages only (localized)
    '/((?!api|trpc|_next|_vercel|.*\\..*).*)',

    // API routes
    '/api/:path*',
  ],
};