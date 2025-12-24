# 🔐 Token Integration: NextAuth + JWT Refresh

## Current Architecture

This application uses **two authentication systems** working together:

1. **NextAuth (OAuth + Session Management)**
   - Handles Google OAuth login
   - Stores user info in session
   - Manages backend JWT token in session

2. **JWT Token Refresh System**
   - Refreshes expired tokens automatically
   - Works with localStorage fallback
   - Handles 401 errors gracefully

## Token Flow

```
┌─────────────────────────────────────────────────────────┐
│                    User Login Flow                       │
└─────────────────────────────────────────────────────────┘

1. User clicks "Sign in with Google"
   ↓
2. NextAuth handles Google OAuth
   ↓
3. Backend receives Google token
   ↓
4. Backend creates user account (if new)
   ↓
5. Backend generates JWT tokens:
   - access_token (1 hour)
   - refresh_token (7 days)
   ↓
6. NextAuth stores in session:
   - session.accessToken (backend JWT)
   - session.googleAccessToken (for Calendar API)
   ↓
7. Session is ready! ✅
```

## How Tokens Are Used

### API Requests Priority:

```typescript
// Priority 1: Try NextAuth session
const session = await getSession();
const token = session?.accessToken;

// Priority 2: Fallback to localStorage
if (!token) {
  token = localStorage.getItem('access_token');
}

// Add to request
config.headers.Authorization = `Bearer ${token}`;
```

### Why This Approach?

1. **NextAuth Integration**: Seamless with existing auth flow
2. **Automatic Refresh**: Token refresh works in background
3. **Backward Compatibility**: localStorage fallback for direct API usage
4. **Security**: Tokens managed by NextAuth session (httpOnly cookies possible)

## Token Storage Locations

| Token Type | Storage | Usage |
|------------|---------|-------|
| `session.accessToken` | NextAuth Session | Primary - All API calls |
| `session.googleAccessToken` | NextAuth Session | Google Calendar API only |
| `localStorage.access_token` | Browser localStorage | Fallback for direct API calls |
| `localStorage.refresh_token` | Browser localStorage | Token refresh mechanism |

## When to Use Each Storage?

### Use NextAuth Session (✅ Recommended)
```typescript
const { data: session } = useSession();
const token = session?.accessToken;

// All authenticated API calls use this automatically
await apiClient.get('/tasks');
```

### Use localStorage (🔧 Advanced)
```typescript
// Manual API calls outside React components
const token = localStorage.getItem('access_token');
const response = await fetch(`${apiUrl}/tasks`, {
  headers: {
    Authorization: `Bearer ${token}`
  }
});
```

## Error 403 Forbidden - Troubleshooting

### Issue: 403 Forbidden Error

**Possible Causes:**

1. **Token from wrong source**
   ```typescript
   // ❌ Wrong - using localStorage directly
   const token = localStorage.getItem('access_token');
   
   // ✅ Correct - using session
   const session = await getSession();
   const token = session?.accessToken;
   ```

2. **Token not saved in session**
   - Check NextAuth callback configuration
   - Verify backend returns tokens correctly

3. **Token format incorrect**
   ```typescript
   // ✅ Correct format
   Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   
   // ❌ Wrong format
   Authorization: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   ```

### Debugging Steps:

#### 1. Check Session Token
```typescript
import { useSession } from 'next-auth/react';

function DebugComponent() {
  const { data: session } = useSession();
  
  console.log('Session:', session);
  console.log('Access Token:', session?.accessToken);
  console.log('Token Preview:', session?.accessToken?.substring(0, 20) + '...');
  
  return null;
}
```

#### 2. Check Request Headers
Open DevTools → Network → Select API request → Check Headers:
```
Request Headers:
  Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

#### 3. Verify Token in Backend
```bash
# Test token manually with curl
curl -X GET "http://localhost:8000/api/v1/users/me" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"

# Expected: 200 OK with user data
# If 403: Token is invalid or expired
```

#### 4. Check NextAuth Configuration
```typescript
// src/app/api/auth/[...nextauth]/route.ts

callbacks: {
  async jwt({ token, account, user }) {
    // ✅ Make sure backendAccessToken is saved
    if (account) {
      token.backendAccessToken = data.access_token;
      console.log('Backend token saved:', token.backendAccessToken);
    }
    return token;
  },
  
  async session({ session, token }) {
    // ✅ Make sure token is passed to session
    session.accessToken = token.backendAccessToken;
    console.log('Session token:', session.accessToken);
    return session;
  }
}
```

## Complete Working Example

### Component Using API

```typescript
'use client';

import { useSession } from 'next-auth/react';
import { useEffect, useState } from 'react';
import { apiClient } from '@/lib/api';

export default function TasksComponent() {
  const { data: session, status } = useSession();
  const [tasks, setTasks] = useState([]);

  useEffect(() => {
    if (status === 'authenticated' && session?.accessToken) {
      fetchTasks();
    }
  }, [status, session]);

  const fetchTasks = async () => {
    try {
      // apiClient automatically uses session.accessToken
      const response = await apiClient.get('/tasks');
      setTasks(response.data.data);
      console.log('✅ Tasks loaded successfully');
    } catch (error: any) {
      if (error.response?.status === 403) {
        console.error('❌ 403 Forbidden - Token invalid or expired');
        console.log('Session token:', session?.accessToken?.substring(0, 20));
      }
      console.error('Error fetching tasks:', error);
    }
  };

  if (status === 'loading') {
    return <div>Loading...</div>;
  }

  if (!session) {
    return <div>Please sign in</div>;
  }

  return (
    <div>
      <h1>Tasks</h1>
      {/* Render tasks */}
    </div>
  );
}
```

## Token Sync Between Systems

### Keep localStorage in sync with Session

```typescript
// In dashboard layout or root component
import { useSession } from 'next-auth/react';
import { useEffect } from 'react';

export default function DashboardLayout({ children }) {
  const { data: session } = useSession();

  useEffect(() => {
    if (session?.accessToken) {
      // Sync session token to localStorage for consistency
      localStorage.setItem('access_token', session.accessToken);
      console.log('✅ Token synced to localStorage');
    }
  }, [session?.accessToken]);

  return <>{children}</>;
}
```

## Testing Token Integration

### Test 1: Verify Token in Session
```typescript
const { data: session } = useSession();

console.log('Session Status:', session ? 'Authenticated' : 'Not authenticated');
console.log('Has Access Token:', !!session?.accessToken);
console.log('Token Length:', session?.accessToken?.length);
console.log('Token Start:', session?.accessToken?.substring(0, 30));
```

**Expected Output:**
```
Session Status: Authenticated
Has Access Token: true
Token Length: 200+ characters
Token Start: eyJhbGciOiJIUzI1NiIsInR5cCI6...
```

### Test 2: Verify API Request
```typescript
// Add request interceptor logging
apiClient.interceptors.request.use((config) => {
  console.log('🔍 API Request:', {
    url: config.url,
    method: config.method,
    hasAuth: !!config.headers.Authorization,
    authPreview: config.headers.Authorization?.substring(0, 30)
  });
  return config;
});
```

**Expected Console:**
```
🔍 API Request: {
  url: '/tasks',
  method: 'GET',
  hasAuth: true,
  authPreview: 'Bearer eyJhbGciOiJIUzI1NiIsIn...'
}
```

### Test 3: API Call Success
```typescript
try {
  const response = await apiClient.get('/users/me');
  console.log('✅ API call successful:', response.data);
} catch (error: any) {
  console.log('❌ Status:', error.response?.status);
  console.log('❌ Error:', error.response?.data);
}
```

**Expected Output:**
```
✅ API call successful: {
  id: 1,
  email: "user@example.com",
  name: "User Name",
  ...
}
```

## Common Issues & Solutions

### Issue 1: Session has no accessToken

**Symptom:**
```typescript
console.log(session?.accessToken); // undefined
```

**Solution:**
1. Check NextAuth callback saves token:
   ```typescript
   token.backendAccessToken = data.access_token;
   ```

2. Check session callback passes token:
   ```typescript
   session.accessToken = token.backendAccessToken;
   ```

3. Sign out and sign in again to refresh session

---

### Issue 2: Token exists but still 403

**Symptom:**
- Token present in session
- Still getting 403 Forbidden

**Solution:**
1. Verify token format is correct (JWT)
2. Check backend validates token correctly
3. Verify backend secret matches
4. Test token manually with curl

---

### Issue 3: Token not included in request

**Symptom:**
```typescript
// Network tab shows
Authorization: undefined
```

**Solution:**
1. Check getSession() is awaited:
   ```typescript
   const session = await getSession(); // ✅ with await
   ```

2. Verify interceptor is loaded before requests

3. Check session is available in browser context

---

## Security Best Practices

### ✅ DO's

1. **Use session token as primary source**
   ```typescript
   const session = await getSession();
   const token = session?.accessToken;
   ```

2. **Validate token on backend**
   ```python
   # Backend
   verify_jwt_token(token)
   ```

3. **Implement token refresh**
   - Already implemented in apiClient
   - Handles 401 errors automatically

4. **Clear session on logout**
   ```typescript
   await signOut({ callbackUrl: '/login' });
   ```

### ❌ DON'Ts

1. **Don't expose tokens in console (production)**
   ```typescript
   // ❌ Remove in production
   console.log('Token:', token);
   ```

2. **Don't store tokens in insecure places**
   - ✅ NextAuth session (encrypted)
   - ✅ httpOnly cookies (when configured)
   - ❌ Plain localStorage (fallback only)

3. **Don't ignore token expiration**
   - Use auto-refresh mechanism
   - Handle 401 errors properly

## Summary

**Current Setup:**
- ✅ NextAuth manages OAuth and sessions
- ✅ Backend JWT tokens stored in session
- ✅ apiClient automatically uses session token
- ✅ Fallback to localStorage for compatibility
- ✅ Auto-refresh on token expiry

**For 403 Errors:**
1. Check `session.accessToken` exists
2. Verify token format in request headers
3. Test token with curl
4. Check backend token validation
5. Sign out and sign in again if needed

**Token Priority:**
1. NextAuth session (primary) ✅
2. localStorage (fallback)
3. No token → redirect to login

The integration is complete and should work seamlessly! 🎉
