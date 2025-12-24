# Token Refresh Testing Guide

## Manual Testing Steps

### Test 1: Reactive Token Refresh (After 401 Error)

**Scenario:** Access token expires, user continues working

**Steps:**
1. Login to the application
2. Open browser DevTools → Console
3. Check localStorage for tokens:
   ```javascript
   console.log('Access Token:', localStorage.getItem('access_token'));
   console.log('Refresh Token:', localStorage.getItem('refresh_token'));
   ```

4. Manually expire the access token (for testing):
   ```javascript
   // Save current tokens
   const refreshToken = localStorage.getItem('refresh_token');
   
   // Set a fake expired access token
   localStorage.setItem('access_token', 'expired_token_for_testing');
   ```

5. Make any API call (e.g., create/edit a task, save project)

6. **Expected Result:**
   - ✅ Console shows: "🔄 Refreshing token..."
   - ✅ Request fails with 401
   - ✅ Token refresh triggered automatically
   - ✅ New tokens saved to localStorage
   - ✅ Original request retried with new token
   - ✅ Operation succeeds without user intervention

7. **Verify:**
   ```javascript
   // Check that tokens were updated
   console.log('New Access Token:', localStorage.getItem('access_token'));
   // Should be different from the expired one
   ```

---

### Test 2: Silent Token Refresh (Proactive)

**Scenario:** Token refreshed before it expires

**Steps:**
1. Login to the application

2. Force a quick refresh for testing (temporary):
   ```javascript
   // Import token manager in browser console
   // Simulate token expiring in 10 seconds
   tokenManager.startAutoRefresh(10);
   ```

3. Wait 5 seconds (it refreshes 5 seconds before expiry)

4. **Expected Result:**
   - ✅ Console shows: "🔄 Token auto-refresh scheduled in 0.08 minutes"
   - ✅ After 5 seconds: "🔄 Refreshing token silently..."
   - ✅ Console shows: "✅ Token refreshed successfully"
   - ✅ New tokens in localStorage
   - ✅ Next refresh scheduled automatically

5. **Verify:**
   ```javascript
   // Tokens should be updated
   console.log('Access Token:', localStorage.getItem('access_token'));
   console.log('Refresh Token:', localStorage.getItem('refresh_token'));
   ```

---

### Test 3: Refresh Token Failure

**Scenario:** Refresh token is invalid/expired

**Steps:**
1. Login to the application

2. Manually invalidate refresh token:
   ```javascript
   localStorage.setItem('refresh_token', 'invalid_refresh_token');
   ```

3. Make any API call or wait for auto-refresh

4. **Expected Result:**
   - ✅ Console shows: "❌ Silent refresh failed"
   - ✅ Tokens cleared from localStorage
   - ✅ User redirected to login page
   - ✅ No infinite refresh loop

5. **Verify:**
   ```javascript
   // Tokens should be cleared
   console.log('Access Token:', localStorage.getItem('access_token')); // null
   console.log('Refresh Token:', localStorage.getItem('refresh_token')); // null
   ```

---

### Test 4: Multiple Simultaneous Requests

**Scenario:** Multiple API calls when token is expired

**Steps:**
1. Login to the application

2. Manually expire access token:
   ```javascript
   localStorage.setItem('access_token', 'expired_token');
   ```

3. Make multiple API calls simultaneously:
   ```javascript
   // In browser console
   Promise.all([
     apiClient.get('/tasks'),
     apiClient.get('/projects'),
     apiClient.get('/users/me')
   ]).then(results => {
     console.log('All requests succeeded:', results);
   });
   ```

4. **Expected Result:**
   - ✅ Only ONE refresh request sent to backend
   - ✅ Other requests queued
   - ✅ All requests retry with new token
   - ✅ All requests succeed
   - ✅ No duplicate refresh calls

5. **Verify Network Tab:**
   - Only 1 call to `/auth/refresh`
   - All other calls retried successfully

---

### Test 5: Logout Clears Everything

**Scenario:** User logs out

**Steps:**
1. Login to the application

2. Verify tokens exist:
   ```javascript
   console.log('Has tokens:', tokenManager.isAuthenticated()); // true
   ```

3. Click Logout button

4. **Expected Result:**
   - ✅ Console shows: "🛑 Token auto-refresh stopped"
   - ✅ Console shows: "✅ Logged out successfully"
   - ✅ Tokens cleared from localStorage
   - ✅ Redirected to login page
   - ✅ No more auto-refresh timers

5. **Verify:**
   ```javascript
   console.log('Access Token:', localStorage.getItem('access_token')); // null
   console.log('Refresh Token:', localStorage.getItem('refresh_token')); // null
   console.log('Authenticated:', tokenManager.isAuthenticated()); // false
   ```

---

### Test 6: Long Working Session

**Scenario:** User works for multiple hours

**Steps:**
1. Login to the application

2. Keep the application open and work normally:
   - Create tasks
   - Edit projects
   - Navigate between pages
   - Save changes

3. Monitor console for refresh messages

4. **Expected Result (after 55 minutes):**
   - ✅ Console shows: "🔄 Refreshing token silently..."
   - ✅ Console shows: "✅ Token refreshed successfully"
   - ✅ User continues working without interruption
   - ✅ No need to login again

5. **Expected Result (after 2 hours):**
   - ✅ Multiple silent refreshes occurred
   - ✅ User still working seamlessly
   - ✅ No 401 errors
   - ✅ No login prompts

---

## Backend API Testing

### Test Refresh Endpoint

```bash
# 1. Login to get tokens
curl -X POST "http://localhost:8000/api/v1/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'

# Save the refresh_token from response

# 2. Test refresh endpoint
curl -X POST "http://localhost:8000/api/v1/auth/refresh" \
  -H "Content-Type: application/json" \
  -d '{
    "refresh_token": "YOUR_REFRESH_TOKEN_HERE"
  }'

# Expected: New access_token and refresh_token
```

### Test with Expired Refresh Token

```bash
curl -X POST "http://localhost:8000/api/v1/auth/refresh" \
  -H "Content-Type: application/json" \
  -d '{
    "refresh_token": "invalid_or_expired_token"
  }'

# Expected: 401 error with message "Invalid or expired refresh token"
```

---

## Automated Testing (Optional)

### Unit Test Example (Jest)

```typescript
import { tokenManager } from '@/lib/tokenManager';

describe('TokenManager', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test('should save tokens', () => {
    tokenManager.saveTokens('access123', 'refresh456', 3600);
    
    expect(localStorage.getItem('access_token')).toBe('access123');
    expect(localStorage.getItem('refresh_token')).toBe('refresh456');
  });

  test('should check authentication', () => {
    expect(tokenManager.isAuthenticated()).toBe(false);
    
    tokenManager.saveTokens('access123', 'refresh456', 3600);
    
    expect(tokenManager.isAuthenticated()).toBe(true);
  });

  test('should clear tokens', () => {
    tokenManager.saveTokens('access123', 'refresh456', 3600);
    tokenManager.clearTokens();
    
    expect(localStorage.getItem('access_token')).toBeNull();
    expect(localStorage.getItem('refresh_token')).toBeNull();
  });
});
```

---

## Common Issues & Solutions

### Issue: Token refresh not triggered

**Symptoms:**
- Getting 401 errors
- No refresh attempts in console

**Solutions:**
1. Check if refresh token exists:
   ```javascript
   console.log(localStorage.getItem('refresh_token'));
   ```

2. Verify interceptor is loaded:
   ```javascript
   console.log(apiClient.interceptors.response);
   ```

3. Check for errors in console

---

### Issue: Infinite refresh loop

**Symptoms:**
- Multiple refresh requests
- Console flooded with refresh messages

**Solutions:**
1. Check `_retry` flag in requests
2. Verify queue mechanism is working
3. Clear tokens and re-login

---

### Issue: User logged out unexpectedly

**Symptoms:**
- Redirected to login after working
- Tokens cleared from localStorage

**Possible Causes:**
1. Refresh token expired (7 days default)
2. Backend invalidated refresh token
3. Refresh request failed

**Solutions:**
1. Check console for error messages
2. Verify backend logs
3. Check refresh token expiry time

---

## Performance Monitoring

### Monitor Token Refreshes

Add this to your app to track refreshes:

```typescript
let refreshCount = 0;

// Override silentRefresh to add monitoring
const originalRefresh = tokenManager.silentRefresh.bind(tokenManager);
tokenManager.silentRefresh = async function() {
  refreshCount++;
  console.log(`🔄 Token refresh #${refreshCount}`);
  return originalRefresh();
};

// Check refresh count
console.log('Total refreshes:', refreshCount);
```

### Monitor API Calls

```typescript
// Add this to track all API calls
apiClient.interceptors.request.use((config) => {
  console.log('📡 API Call:', config.method?.toUpperCase(), config.url);
  return config;
});
```

---

## Success Criteria

✅ **Token Refresh is Working If:**

1. User can work for 2+ hours without re-login
2. Console shows silent refresh messages
3. No 401 errors in normal usage
4. Tokens updated in localStorage
5. API calls succeed after token expiry
6. Logout clears all tokens
7. No multiple simultaneous refreshes
8. Failed refresh redirects to login

---

## Quick Test Checklist

- [ ] Login successful, tokens saved
- [ ] Auto-refresh scheduled (check console)
- [ ] Expired token triggers refresh
- [ ] Silent refresh works proactively
- [ ] Multiple requests handled correctly
- [ ] Failed refresh redirects to login
- [ ] Logout clears tokens and stops timer
- [ ] User can work for 2+ hours seamlessly
- [ ] No infinite refresh loops
- [ ] Network tab shows single refresh call

---

## Debugging Tips

### Enable Verbose Logging

```typescript
// Add to tokenManager.ts for more logs
console.log('🔍 Token Manager State:', {
  hasAccessToken: !!localStorage.getItem('access_token'),
  hasRefreshToken: !!localStorage.getItem('refresh_token'),
  isAuthenticated: tokenManager.isAuthenticated(),
  refreshScheduled: !!tokenManager.refreshTimer
});
```

### Monitor LocalStorage Changes

```javascript
// Monitor token changes
['access_token', 'refresh_token'].forEach(key => {
  const original = localStorage.getItem(key);
  
  Object.defineProperty(localStorage, key, {
    get() {
      return original;
    },
    set(value) {
      console.log(`🔄 Token updated: ${key}`, value);
      original = value;
    }
  });
});
```

---

**Testing Complete! 🎉**

If all tests pass, your token refresh implementation is working correctly and users can work seamlessly without interruption.
