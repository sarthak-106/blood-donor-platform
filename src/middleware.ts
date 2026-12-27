import { clerkMiddleware } from '@clerk/nextjs/server';
import { NextRequest, NextResponse, NextFetchEvent } from 'next/server';

function applySecurityHeaders(response: NextResponse) {
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(self)');
  response.headers.set(
    'Strict-Transport-Security',
    'max-age=31536000; includeSubDomains; preload'
  );
  response.headers.set(
    'Content-Security-Policy',
    [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://*.clerk.accounts.dev https://*.clerk.com https://challenges.cloudflare.com https://maps.googleapis.com",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com",
      "img-src 'self' data: blob: https://images.unsplash.com https://api.dicebear.com https://img.clerk.com https://*.clerk.com https://maps.gstatic.com https://maps.googleapis.com",
      "connect-src 'self' https://generativelanguage.googleapis.com https://*.clerk.accounts.dev https://*.clerk.com https://clerk-telemetry.com https://maps.googleapis.com",
      "frame-src 'self' https://challenges.cloudflare.com https://*.clerk.accounts.dev https://*.clerk.com",
      "worker-src 'self' blob:",
      "frame-ancestors 'none'",
    ].join('; ')
  );
  return response;
}

const handleClerk = clerkMiddleware(async (auth, request) => {
  const { pathname } = request.nextUrl;
  const response = applySecurityHeaders(NextResponse.next());

  // Exemption: Patient / Recipient blood request pages allow direct access
  if (pathname.startsWith('/recipient')) {
    return response;
  }

  const isProtectedRoute =
    pathname.startsWith('/admin') || pathname.startsWith('/donor');

  if (isProtectedRoute) {
    await auth.protect();
  }

  return response;
});

export default function middleware(request: NextRequest, event: NextFetchEvent) {
  const hasClerkKeys = Boolean(
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && process.env.CLERK_SECRET_KEY
  );

  if (!hasClerkKeys) {
    return applySecurityHeaders(NextResponse.next());
  }

  return handleClerk(request, event);
}

export const config = {
  matcher: [
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/(api|trpc)(.*)',
  ],
};
