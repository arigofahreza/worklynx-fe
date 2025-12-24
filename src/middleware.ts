import { withAuth } from 'next-auth/middleware';
import { NextResponse } from 'next/server';

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const path = req.nextUrl.pathname;

    // Debug: Log token status for important paths
    if (path.startsWith('/dashboard') || path.startsWith('/onboarding')) {
      console.log(`🔍 Middleware check for ${path}:`, {
        hasToken: !!token,
        onboarding_completed: token?.onboarding_completed,
        department: token?.department,
        position: token?.position,
      });
    }

    // Public paths that don't require authentication
    const publicPaths = ['/auth/signin', '/auth/error'];
    if (publicPaths.some(p => path.startsWith(p))) {
      return NextResponse.next();
    }

    // If user is authenticated but hasn't completed onboarding
    // Redirect to onboarding (except if already on onboarding page)
    if (token && !token.onboarding_completed && !path.startsWith('/onboarding')) {
      console.log(`🔀 Redirecting to onboarding (from ${path}):`, {
        onboarding_completed: token.onboarding_completed,
        department: token.department,
        position: token.position,
      });
      return NextResponse.redirect(new URL('/onboarding', req.url));
    }

    // If user completed onboarding, don't let them access onboarding page
    if (token && token.onboarding_completed && path.startsWith('/onboarding')) {
      console.log('✅ Onboarding already completed, redirecting to dashboard', {
        department: token.department,
        position: token.position,
      });
      return NextResponse.redirect(new URL('/dashboard', req.url));
    }

    // Allow access
    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        // Allow access to auth pages without token
        if (req.nextUrl.pathname.startsWith('/auth/')) {
          return true;
        }
        // Require token for all other pages
        return !!token;
      },
    },
  }
);

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
