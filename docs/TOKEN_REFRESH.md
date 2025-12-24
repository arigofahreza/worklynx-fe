# 🔄 Token Refresh Implementation Guide

## Overview

This project implements automatic JWT token refresh to ensure users remain authenticated without needing to log in repeatedly when their access token expires.

## Architecture

```
┌─────────────────┐                    ┌──────────────────┐
│   Frontend      │                    │   Backend        │
│                 │                    │                  │
│  1. Login       │──────────────────→ │  Generate Tokens │
│                 │  email + password  │                  │
│                 │ ←──────────────────│  access + refresh│
│                 │                    │                  │
│  2. API Call    │──────────────────→ │  Validate Token  │
│                 │  Bearer <access>   │                  │
│                 │ ←──────────────────│  Data / 401      │
│                 │                    │                  │
│  3. If 401      │──────────────────→ │  Validate        │
│  Auto Refresh   │  refresh_token     │  Refresh Token   │
│                 │ ←──────────────────│  NEW tokens      │
│                 │                    │                  │
│  4. Retry       │──────────────────→ │  Process         │
│  Original Call  │  NEW access token  │  Request         │
│                 │ ←──────────────────│  Success ✅      │
└─────────────────┘                    └──────────────────┘
```

## Implementation Components

### 1. API Client with Interceptors (`src/lib/api.ts`)

**Features:**
- Automatically adds access token to every request
- Intercepts 401 errors and triggers token refresh
- Queues failed requests during refresh
- Retries all queued requests with new token

**Key Functions:**
```typescript
// Request Interceptor - Add token to headers
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response Interceptor - Handle 401 and refresh
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Refresh token logic
      // Retry original request
    }
    return Promise.reject(error);
  }
);
```

### 2. Token Manager (`src/lib/tokenManager.ts`)

**Features:**
- Proactive token refresh (before expiry)
- Silent refresh in background
- Auto-schedule next refresh
- Manage token lifecycle

**Key Methods:**

| Method | Description |
|--------|-------------|
| `startAutoRefresh(expiresIn)` | Schedule automatic refresh before token expires |
| `silentRefresh()` | Refresh token in background without user interaction |
| `stopAutoRefresh()` | Cancel scheduled refresh (on logout) |
| `saveTokens()` | Save tokens and start auto-refresh |
| `clearTokens()` | Remove all tokens from storage |
| `isAuthenticated()` | Check if user has valid tokens |

**Usage Example:**
```typescript
// After login
tokenManager.saveTokens(accessToken, refreshToken, expiresIn);

// On logout
tokenManager.stopAutoRefresh();
tokenManager.clearTokens();
```

### 3. Dashboard Layout Integration

The token manager is initialized in the dashboard layout to ensure it's active whenever the user is authenticated.

```typescript
useEffect(() => {
  if (session && tokenManager.isAuthenticated()) {
    tokenManager.startAutoRefresh(3600); // 1 hour
  }
  
  return () => {
    tokenManager.stopAutoRefresh();
  };
}, [session]);
```

## Token Flow

### Scenario 1: Normal Request (Token Valid)

```
User Action → API Request → Access Token Valid → Success ✅
```

### Scenario 2: Token Expired (Reactive Refresh)

```
User Action → API Request → 401 Error → Auto Refresh Token → 
Retry Request → Success ✅
```

User doesn't notice anything - seamless experience!

### Scenario 3: Proactive Refresh (Silent Refresh)

```
Token expires in 5 min → Silent Refresh Triggered → 
New Tokens Saved → User Continues Working ✅
```

No API call interruption!

## Token Storage

Tokens are stored in `localStorage`:

```typescript
localStorage.setItem('access_token', token);
localStorage.setItem('refresh_token', token);
```

**Security Considerations:**
- Access tokens expire in 1 hour (short-lived)
- Refresh tokens expire in 7 days
- All tokens cleared on logout
- HTTPS required in production

## Backend API Endpoints

### POST `/api/v1/auth/refresh`

**Request:**
```json
{
  "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Response (Success):**
```json
{
  "access_token": "NEW_ACCESS_TOKEN",
  "refresh_token": "NEW_REFRESH_TOKEN",
  "token_type": "bearer",
  "expires_in": 3600
}
```

**Response (Error - 401):**
```json
{
  "detail": "Invalid or expired refresh token"
}
```

## Error Handling

### Refresh Success
- New tokens saved automatically
- Original request retried with new token
- User continues working seamlessly

### Refresh Failure
- All tokens cleared from storage
- User redirected to login page
- Error logged to console

## Configuration

### Token Expiry Times

```python
# Backend .env
ACCESS_TOKEN_EXPIRE_MINUTES=60   # 1 hour
REFRESH_TOKEN_EXPIRE_DAYS=7      # 7 days
```

### Refresh Timing

```typescript
// Frontend - Refresh 5 minutes before expiry
const refreshBeforeExpiry = 300; // seconds
const refreshTime = (expiresIn - refreshBeforeExpiry) * 1000;
```

## Usage in Components

No changes needed! Just use `apiClient` normally:

```typescript
import { apiClient } from '@/lib/api';

// Automatic token refresh if expired!
const fetchTasks = async () => {
  const response = await apiClient.get('/tasks');
  return response.data;
};

const updateTask = async (id: number, data: any) => {
  const response = await apiClient.put(`/tasks/${id}`, data);
  return response.data;
};
```

## Login Integration

When implementing login, use the token manager:

```typescript
import { tokenManager } from '@/lib/tokenManager';

async function handleLogin(email: string, password: string) {
  const response = await apiClient.post('/auth/login', {
    email,
    password
  });
  
  const { access_token, refresh_token, expires_in } = response.data;
  
  // Save tokens and start auto-refresh
  tokenManager.saveTokens(access_token, refresh_token, expires_in);
  
  // Redirect to dashboard
  router.push('/dashboard');
}
```

## Logout Integration

```typescript
import { tokenManager } from '@/lib/tokenManager';

async function handleLogout() {
  try {
    await apiClient.post('/auth/logout');
  } finally {
    // Stop refresh timer and clear tokens
    tokenManager.stopAutoRefresh();
    tokenManager.clearTokens();
    
    // Redirect to login
    router.push('/auth/signin');
  }
}
```

## Testing Token Refresh

### Test Reactive Refresh

1. Login to get tokens
2. Manually set access token expiry to 1 minute in backend
3. Wait for token to expire
4. Make any API call (e.g., save task)
5. Observe: Request fails → Auto refresh → Request succeeds ✅

### Test Silent Refresh

1. Login to get tokens
2. Set auto-refresh to 30 seconds: `tokenManager.startAutoRefresh(60)`
3. Wait 30 seconds
4. Check console: "🔄 Refreshing token silently..."
5. Check console: "✅ Token refreshed successfully"
6. Verify new tokens in localStorage

### Test Refresh Failure

1. Login to get tokens
2. Manually invalidate refresh token in backend
3. Make any API call
4. Observe: Auto refresh fails → Redirect to login ✅

## Console Logs

The token manager provides helpful console logs:

```
🔄 Token auto-refresh scheduled in 55 minutes
🔄 Refreshing token silently...
✅ Token refreshed successfully
❌ Silent refresh failed: [error details]
🛑 Token auto-refresh stopped
```

## Best Practices

### ✅ DO's

1. **Always use `apiClient` for API calls**
   - Auto token refresh included
   
2. **Start token manager after login**
   ```typescript
   tokenManager.saveTokens(access, refresh, expiresIn);
   ```

3. **Stop token manager on logout**
   ```typescript
   tokenManager.stopAutoRefresh();
   tokenManager.clearTokens();
   ```

4. **Handle token manager in layout/root component**
   - Ensures it's active during entire session

### ❌ DON'Ts

1. **Don't use `fetch()` directly**
   - Use `apiClient` to get auto refresh

2. **Don't store tokens in cookies without HttpOnly**
   - XSS vulnerability

3. **Don't forget to clear tokens on logout**
   - Security risk

4. **Don't refresh token multiple times simultaneously**
   - Already handled by queue mechanism

## Security Considerations

1. **Token Storage**
   - Currently using localStorage (acceptable for access tokens)
   - Consider httpOnly cookies for refresh tokens in production

2. **Token Rotation**
   - Backend generates new refresh token on each refresh
   - Old refresh token is invalidated

3. **HTTPS Required**
   - Always use HTTPS in production
   - Prevents token interception

4. **Token Expiry**
   - Short-lived access tokens (1 hour)
   - Longer-lived refresh tokens (7 days)
   - Reduces impact of token theft

## Troubleshooting

### Issue: Token refresh not working

**Solution:**
- Check console for error messages
- Verify refresh token exists in localStorage
- Verify backend `/auth/refresh` endpoint is accessible
- Check network tab for 401 errors

### Issue: User redirected to login unexpectedly

**Solution:**
- Verify refresh token is still valid (not expired)
- Check if backend invalidated the refresh token
- Look for "refresh failed" messages in console

### Issue: Multiple refresh requests

**Solution:**
- Already handled by queue mechanism
- If persists, check for race conditions in your code

## Summary

**Without Token Refresh:**
- User login → Work for 1 hour → Token expired → Error → Manual re-login required ❌

**With Token Refresh:**
- User login → Work for unlimited time → Token auto-refreshed → Seamless experience ✅

**Key Benefits:**
1. No manual re-login required
2. Seamless user experience
3. Automatic background refresh
4. All API calls work transparently
5. Secure token management

The implementation is complete and ready to use! 🎉
