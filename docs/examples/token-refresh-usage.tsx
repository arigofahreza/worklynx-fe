// Example Login Component with Token Refresh Integration
// This is a reference implementation

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiClient } from '@/lib/api';
import { tokenManager } from '@/lib/tokenManager';

export default function LoginExample() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Call backend login endpoint
      const response = await apiClient.post('/auth/login', {
        email,
        password
      });

      const { 
        access_token, 
        refresh_token, 
        expires_in = 3600 // Default to 1 hour if not provided
      } = response.data;

      // Save tokens and start auto-refresh
      tokenManager.saveTokens(access_token, refresh_token, expires_in);

      console.log('✅ Login successful');
      console.log('🔄 Token auto-refresh started');

      // Redirect to dashboard
      router.push('/dashboard');
    } catch (error: any) {
      console.error('❌ Login failed:', error);
      setError(error.response?.data?.detail || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleLogin} className="space-y-4">
      {error && (
        <div className="bg-red-50 text-red-600 p-3 rounded-lg">
          {error}
        </div>
      )}

      <div>
        <label className="block text-sm font-medium mb-2">Email</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full px-4 py-2 border rounded-lg"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Password</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full px-4 py-2 border rounded-lg"
          required
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
      >
        {loading ? 'Logging in...' : 'Login'}
      </button>
    </form>
  );
}

// Example Logout Component
export function LogoutExample() {
  const router = useRouter();

  const handleLogout = async () => {
    try {
      // Optional: Call backend logout endpoint
      await apiClient.post('/auth/logout');
    } catch (error) {
      console.error('Logout request failed:', error);
      // Continue with logout even if backend call fails
    } finally {
      // Stop auto-refresh timer
      tokenManager.stopAutoRefresh();
      
      // Clear all tokens
      tokenManager.clearTokens();
      
      console.log('✅ Logged out successfully');
      
      // Redirect to login
      router.push('/auth/signin');
    }
  };

  return (
    <button
      onClick={handleLogout}
      className="px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg"
    >
      Logout
    </button>
  );
}

// Example: Using API client in any component
export async function ComponentExample() {
  // No special handling needed - token refresh is automatic!
  
  const fetchData = async () => {
    try {
      // If token expired, it will auto-refresh and retry
      const response = await apiClient.get('/tasks');
      return response.data;
    } catch (error) {
      console.error('Failed to fetch tasks:', error);
      throw error;
    }
  };

  const saveData = async (taskId: number, data: any) => {
    try {
      // Token auto-refreshed if expired
      const response = await apiClient.put(`/tasks/${taskId}`, data);
      console.log('✅ Task saved successfully');
      return response.data;
    } catch (error) {
      console.error('Failed to save task:', error);
      throw error;
    }
  };

  return {
    fetchData,
    saveData
  };
}

// Example: Protected Route Check
export function useAuthCheck() {
  const router = useRouter();

  const checkAuth = () => {
    if (!tokenManager.isAuthenticated()) {
      console.log('❌ Not authenticated, redirecting to login');
      router.push('/auth/signin');
      return false;
    }
    return true;
  };

  return { checkAuth, isAuthenticated: tokenManager.isAuthenticated() };
}
