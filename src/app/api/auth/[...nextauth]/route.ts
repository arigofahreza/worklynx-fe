import NextAuth from 'next-auth';
import GoogleProvider from 'next-auth/providers/google';

const handler = NextAuth({
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      authorization: {
        params: {
          scope: 'openid email profile https://www.googleapis.com/auth/calendar.readonly https://www.googleapis.com/auth/calendar.events',
          access_type: 'offline',
          prompt: 'consent',
        },
      },
    }),
  ],
  callbacks: {
    async signIn({ user, account, profile }) {
      return true;
    },
    async jwt({ token, account, user, trigger, session }) {
      // Handle session update from client (e.g., after onboarding)
      if (trigger === 'update' && session) {
        console.log('🔄 Session update triggered:', session);
        if (session.department) token.department = session.department;
        if (session.position) token.position = session.position;
        if (typeof session.onboarding_completed === 'boolean') {
          token.onboarding_completed = session.onboarding_completed;
        }
        console.log('✅ Token updated with new values');
        return token;
      }

      // Exchange Google token for backend JWT
      if (account?.provider === 'google' && account?.id_token) {
        try {
          console.log('🔄 Exchanging Google token for backend JWT...');
          
          const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/google`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              id_token: account.id_token,
            }),
          });

          if (response.ok) {
            const data = await response.json();
            console.log('✅ Backend JWT obtained successfully');
            
            // Store backend JWT tokens
            token.backendAccessToken = data.access_token;
            token.backendRefreshToken = data.refresh_token;
            token.tokenExpiresAt = Date.now() + (data.expires_in * 1000);
            
            // Store user info from backend
            if (data.user) {
              token.id = data.user.id.toString();
              token.email = data.user.email;
              token.name = data.user.name;
              token.department = data.user.department;
              token.position = data.user.position;
              token.onboarding_completed = data.user.onboarding_completed || false;
              
              console.log('👤 User data from backend:', {
                id: data.user.id,
                email: data.user.email,
                department: data.user.department,
                position: data.user.position,
                onboarding_completed: data.user.onboarding_completed,
              });
            }
            
            // Double-check: Fetch latest user data from /users/me to ensure onboarding status is current
            try {
              const userResponse = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/users/me`, {
                headers: {
                  Authorization: `Bearer ${data.access_token}`,
                },
              });
              
              if (userResponse.ok) {
                const userData = await userResponse.json();
                console.log('🔄 Fresh user data fetched:', {
                  onboarding_completed: userData.onboarding_completed,
                  department: userData.department,
                  position: userData.position,
                });
                
                // Update token with fresh data
                if (userData.onboarding_completed !== undefined) {
                  token.onboarding_completed = userData.onboarding_completed;
                }
                if (userData.department) {
                  token.department = userData.department;
                }
                if (userData.position) {
                  token.position = userData.position;
                }
              }
            } catch (fetchError) {
              console.error('⚠️ Could not fetch fresh user data:', fetchError);
              // Continue with data from auth response
            }
          } else {
            console.error('❌ Failed to exchange Google token:', response.status);
          }
        } catch (error) {
          console.error('❌ Error exchanging Google token:', error);
        }
        
        // Also store Google tokens for Calendar API
        token.googleAccessToken = account.access_token;
        token.googleRefreshToken = account.refresh_token;
      }
      
      // Check if backend token needs refresh
      if (token.backendRefreshToken && token.tokenExpiresAt && Date.now() >= (token.tokenExpiresAt as number)) {
        try {
          console.log('🔄 Refreshing backend token...');
          
          const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/refresh`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              refresh_token: token.backendRefreshToken,
            }),
          });

          if (response.ok) {
            const data = await response.json();
            console.log('✅ Backend token refreshed successfully');
            
            token.backendAccessToken = data.access_token;
            token.backendRefreshToken = data.refresh_token;
            token.tokenExpiresAt = Date.now() + (data.expires_in * 1000);
          } else {
            console.error('❌ Failed to refresh backend token:', response.status);
          }
        } catch (error) {
          console.error('❌ Error refreshing backend token:', error);
        }
      }
      
      if (user) {
        token.id = user.id;
        token.email = user.email;
        token.name = user.name;
        token.picture = user.image;
      }
      return token;
    },
    async session({ session, token }) {
      // Use backend JWT for API calls
      session.accessToken = token.backendAccessToken as string;
      // Keep Google token for Calendar API
      session.googleAccessToken = token.googleAccessToken as string;
      
      if (session.user) {
        session.user.id = token.id as string;
      }
      return session;
    },
  },
  pages: {
    signIn: '/auth/signin',
    error: '/auth/signin', // Redirect ke signin jika ada error
  },
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  secret: process.env.NEXTAUTH_SECRET,
});

export { handler as GET, handler as POST };
