import { defineBoot } from '#q-app/wrappers';
import axios, { type AxiosInstance } from 'axios';
import { useAuthStore } from 'src/stores/auth';
import { Notify } from 'quasar';

declare module 'vue' {
  interface ComponentCustomProperties {
    $axios: AxiosInstance;
    $api: AxiosInstance;
  }
}

// Create axios instance with default config
const api = axios.create({
  baseURL: process.env.API_URL || 'http://localhost:3000/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // Add auth token to requests
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    console.error('Request error:', error);
    return Promise.reject(error instanceof Error ? error : new Error(String(error)));
  },
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Handle 401 Unauthorized errors
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      const refreshToken = localStorage.getItem('refreshToken');
      if (refreshToken) {
        try {
          // Try to refresh the token
          const authStore = useAuthStore();
          const success = await authStore.refreshAuthToken();

          if (success) {
            // Retry the original request with new token
            const newToken = localStorage.getItem('accessToken');
            originalRequest.headers.Authorization = `Bearer ${newToken}`;
            return api(originalRequest);
          }
        } catch (refreshError) {
          console.error('Token refresh failed:', refreshError);
        }
      }

      // If refresh fails or no refresh token, logout
      const authStore = useAuthStore();
      authStore.logout();

      Notify.create({
        type: 'negative',
        message: 'Session expired. Please login again.',
        position: 'top',
      });

      return Promise.reject(error instanceof Error ? error : new Error(String(error)));
    }

    // Handle other errors
    if (error.response?.status === 403) {
      Notify.create({
        type: 'negative',
        message: 'Access denied. You do not have permission.',
        position: 'top',
      });
    } else if (error.response?.status === 404) {
      Notify.create({
        type: 'negative',
        message: 'Resource not found.',
        position: 'top',
      });
    } else if (error.response?.status >= 500) {
      Notify.create({
        type: 'negative',
        message: 'Server error. Please try again later.',
        position: 'top',
      });
    } else if (error.message === 'Network Error') {
      Notify.create({
        type: 'negative',
        message: 'Network error. Please check your connection.',
        position: 'top',
      });
    }

    return Promise.reject(error instanceof Error ? error : new Error(String(error)));
  },
);

export default defineBoot(({ app }) => {
  // Make axios available globally
  app.config.globalProperties.$axios = axios;
  app.config.globalProperties.$api = api;
});

export { api };
