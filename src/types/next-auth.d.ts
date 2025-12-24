import { DefaultSession } from 'next-auth';

declare module 'next-auth' {
  interface Session {
    accessToken?: string; // Backend JWT token
    googleAccessToken?: string; // Google OAuth token for Calendar API
    user: {
      id?: string;
      department?: string;
      position?: string;
      onboarding_completed?: boolean;
    } & DefaultSession['user'];
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    backendAccessToken?: string;
    backendRefreshToken?: string;
    tokenExpiresAt?: number;
    googleAccessToken?: string;
    googleRefreshToken?: string;
    department?: string;
    position?: string;
    onboarding_completed?: boolean;
  }
}
