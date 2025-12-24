import axios from 'axios';
import { getSession } from 'next-auth/react';

// FastAPI Backend Configuration
const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1';

export const apiClient = axios.create({
  baseURL: apiUrl,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Flag to prevent multiple simultaneous refresh requests
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value?: unknown) => void;
  reject: (reason?: any) => void;
}> = [];

const processQueue = (error: any = null, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

// Add auth token interceptor
apiClient.interceptors.request.use(async (config) => {
  // Check if running in browser (client-side)
  if (typeof window !== 'undefined') {
    // Try to get token from NextAuth session first
    const session = await getSession();
    let token: string | null | undefined = session?.accessToken;
    
    // Fallback to localStorage for direct API calls
    if (!token) {
      token = localStorage.getItem('access_token');
    }
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Response interceptor for automatic token refresh
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // If error is 401 and we haven't already tried to refresh
    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        // If already refreshing, queue this request
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return apiClient(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      if (typeof window !== 'undefined') {
        const refreshToken = localStorage.getItem('refresh_token');

        if (!refreshToken) {
          // No refresh token, redirect to login
          localStorage.removeItem('access_token');
          localStorage.removeItem('refresh_token');
          window.location.href = '/auth/signin';
          return Promise.reject(error);
        }

        try {
          // Call refresh endpoint
          const response = await axios.post(`${apiUrl}/auth/refresh`, {
            refresh_token: refreshToken,
          });

          const { access_token, refresh_token: newRefreshToken } = response.data;

          // Save new tokens
          localStorage.setItem('access_token', access_token);
          if (newRefreshToken) {
            localStorage.setItem('refresh_token', newRefreshToken);
          }

          // Update authorization header
          originalRequest.headers.Authorization = `Bearer ${access_token}`;

          // Process queued requests
          processQueue(null, access_token);

          // Retry original request
          return apiClient(originalRequest);
        } catch (refreshError) {
          // Refresh failed, clear tokens and redirect to login
          processQueue(refreshError, null);
          localStorage.removeItem('access_token');
          localStorage.removeItem('refresh_token');
          window.location.href = '/auth/signin';
          return Promise.reject(refreshError);
        } finally {
          isRefreshing = false;
        }
      }
    }

    return Promise.reject(error);
  }
);


// Tasks API
export const tasksApi = {
  getAll: async () => {
    const response = await apiClient.get('/tasks');
    return response.data;
  },
  getById: async (id: number) => {
    const response = await apiClient.get(`/tasks/${id}`);
    return response.data;
  },
  create: async (data: any) => {
    const response = await apiClient.post('/tasks', data);
    return response.data;
  },
  update: async (id: number, data: any) => {
    const response = await apiClient.put(`/tasks/${id}`, data);
    return response.data;
  },
  delete: async (id: number) => {
    const response = await apiClient.delete(`/tasks/${id}`);
    return response.data;
  },
};

// Projects API
export const projectsApi = {
  getAll: async () => {
    const response = await apiClient.get('/projects');
    return response.data;
  },
  getById: async (id: number) => {
    const response = await apiClient.get(`/projects/${id}`);
    return response.data;
  },
  create: async (data: any) => {
    const response = await apiClient.post('/projects', data);
    return response.data;
  },
  update: async (id: number, data: any) => {
    const response = await apiClient.put(`/projects/${id}`, data);
    return response.data;
  },
  delete: async (id: number) => {
    const response = await apiClient.delete(`/projects/${id}`);
    return response.data;
  },
};

// Materials API
export const materialsApi = {
  getAll: async () => {
    const response = await apiClient.get('/materials');
    return response.data;
  },
  getById: async (id: number) => {
    const response = await apiClient.get(`/materials/${id}`);
    return response.data;
  },
  create: async (data: any) => {
    const response = await apiClient.post('/materials', data);
    return response.data;
  },
  update: async (id: number, data: any) => {
    const response = await apiClient.put(`/materials/${id}`, data);
    return response.data;
  },
  delete: async (id: number) => {
    const response = await apiClient.delete(`/materials/${id}`);
    return response.data;
  },
};

// Suppliers API
export const suppliersApi = {
  getAll: async () => {
    const response = await apiClient.get('/suppliers');
    return response.data;
  },
  getById: async (id: number) => {
    const response = await apiClient.get(`/suppliers/${id}`);
    return response.data;
  },
  create: async (data: any) => {
    const response = await apiClient.post('/suppliers', data);
    return response.data;
  },
  update: async (id: number, data: any) => {
    const response = await apiClient.put(`/suppliers/${id}`, data);
    return response.data;
  },
  delete: async (id: number) => {
    const response = await apiClient.delete(`/suppliers/${id}`);
    return response.data;
  },
};

// Files API (NAS)
export const filesApi = {
  getAll: async () => {
    const response = await apiClient.get('/files');
    return response.data;
  },
  getById: async (id: number) => {
    const response = await apiClient.get(`/files/${id}`);
    return response.data;
  },
  create: async (data: any) => {
    const response = await apiClient.post('/files', data);
    return response.data;
  },
  update: async (id: number, data: any) => {
    const response = await apiClient.put(`/files/${id}`, data);
    return response.data;
  },
  delete: async (id: number) => {
    const response = await apiClient.delete(`/files/${id}`);
    return response.data;
  },
};

// Calendar Events API
export const calendarApi = {
  getAll: async () => {
    const response = await apiClient.get('/calendar-events');
    return response.data;
  },
  getById: async (id: number) => {
    const response = await apiClient.get(`/calendar-events/${id}`);
    return response.data;
  },
  create: async (data: any) => {
    const response = await apiClient.post('/calendar-events', data);
    return response.data;
  },
  update: async (id: number, data: any) => {
    const response = await apiClient.put(`/calendar-events/${id}`, data);
    return response.data;
  },
  delete: async (id: number) => {
    const response = await apiClient.delete(`/calendar-events/${id}`);
    return response.data;
  },
};
