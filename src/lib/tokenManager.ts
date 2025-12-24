import axios from 'axios';

const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1';

class TokenManager {
  private refreshTimer: NodeJS.Timeout | null = null;

  /**
   * Start automatic token refresh before expiry
   * @param expiresIn - Token expiry time in seconds (e.g., 3600 for 1 hour)
   */
  startAutoRefresh(expiresIn: number) {
    // Clear existing timer
    this.stopAutoRefresh();

    // Refresh 5 minutes before expiry (or half the expiry time if less than 10 minutes)
    const refreshBeforeExpiry = Math.min(300, expiresIn / 2);
    const refreshTime = (expiresIn - refreshBeforeExpiry) * 1000;

    console.log(`🔄 Token auto-refresh scheduled in ${refreshTime / 1000 / 60} minutes`);

    this.refreshTimer = setTimeout(() => {
      this.silentRefresh();
    }, refreshTime);
  }

  /**
   * Silently refresh token in the background
   */
  async silentRefresh() {
    try {
      const refreshToken = localStorage.getItem('refresh_token');

      if (!refreshToken) {
        console.warn('⚠️ No refresh token found');
        return;
      }

      console.log('🔄 Refreshing token silently...');

      const response = await axios.post(`${apiUrl}/auth/refresh`, {
        refresh_token: refreshToken,
      });

      const { access_token, refresh_token: newRefreshToken, expires_in } = response.data;

      // Save new tokens
      localStorage.setItem('access_token', access_token);
      if (newRefreshToken) {
        localStorage.setItem('refresh_token', newRefreshToken);
      }

      console.log('✅ Token refreshed successfully');

      // Schedule next refresh
      if (expires_in) {
        this.startAutoRefresh(expires_in);
      } else {
        // Default to 1 hour if not provided
        this.startAutoRefresh(3600);
      }
    } catch (error) {
      console.error('❌ Silent refresh failed:', error);
      
      // Clear tokens and redirect to login
      this.clearTokens();
      
      if (typeof window !== 'undefined') {
        window.location.href = '/auth/signin';
      }
    }
  }

  /**
   * Stop automatic token refresh
   */
  stopAutoRefresh() {
    if (this.refreshTimer) {
      clearTimeout(this.refreshTimer);
      this.refreshTimer = null;
      console.log('🛑 Token auto-refresh stopped');
    }
  }

  /**
   * Clear all tokens from storage
   */
  clearTokens() {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
    }
  }

  /**
   * Save tokens and start auto-refresh
   */
  saveTokens(accessToken: string, refreshToken: string, expiresIn: number = 3600) {
    if (typeof window !== 'undefined') {
      localStorage.setItem('access_token', accessToken);
      localStorage.setItem('refresh_token', refreshToken);
      
      // Start auto-refresh
      this.startAutoRefresh(expiresIn);
      
      console.log('✅ Tokens saved and auto-refresh started');
    }
  }

  /**
   * Check if user is authenticated
   */
  isAuthenticated(): boolean {
    if (typeof window === 'undefined') return false;
    
    const accessToken = localStorage.getItem('access_token');
    const refreshToken = localStorage.getItem('refresh_token');
    
    return !!(accessToken && refreshToken);
  }

  /**
   * Get current access token
   */
  getAccessToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('access_token');
  }

  /**
   * Get current refresh token
   */
  getRefreshToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('refresh_token');
  }
}

// Export singleton instance
export const tokenManager = new TokenManager();
