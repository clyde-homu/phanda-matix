import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';

interface User {
  id: string;
  email: string;
  username: string;
  role: string;
  permissions: string[];
}

interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export const useAuthStore = defineStore('auth', () => {
  const router = useRouter();

  // State
  const user = ref<User | null>(null);
  const accessToken = ref<string | null>(null);
  const refreshToken = ref<string | null>(null);

  // Getters
  const isAuthenticated = computed(() => !!accessToken.value);
  const currentUser = computed(() => user.value);
  const isAdmin = computed(() => user.value?.role === 'admin');

  // Actions
  async function login(credentials: { email: string; password: string }) {
    try {
      // Simulated admin users for development
      const ADMIN_USERS = [
        {
          id: 'admin-001',
          email: 'admin@phanda.com',
          password: 'admin123',
          username: 'Admin User',
          role: 'admin',
          permissions: ['all'],
        },
      ];

      // Simulate API call delay
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Check credentials
      const adminUser = ADMIN_USERS.find(
        (u) => u.email === credentials.email && u.password === credentials.password,
      );

      if (!adminUser) {
        throw new Error('Invalid credentials');
      }

      // Generate tokens
      const tokens: AuthTokens = {
        accessToken: 'simulated-jwt-token-' + Date.now(),
        refreshToken: 'simulated-refresh-token-' + Date.now(),
      };

      // Set auth data
      setAuthData({
        user: {
          id: adminUser.id,
          email: adminUser.email,
          username: adminUser.username,
          role: adminUser.role,
          permissions: adminUser.permissions,
        },
        tokens,
      });

      return { success: true };
    } catch (error: unknown) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Login failed',
      };
    }
  }

  function setAuthData(data: { user: User; tokens: AuthTokens }) {
    user.value = data.user;
    accessToken.value = data.tokens.accessToken;
    refreshToken.value = data.tokens.refreshToken;

    // Persist to localStorage
    localStorage.setItem('accessToken', data.tokens.accessToken);
    localStorage.setItem('refreshToken', data.tokens.refreshToken);
    localStorage.setItem('user', JSON.stringify(data.user));
  }

  function logout() {
    // Clear state
    user.value = null;
    accessToken.value = null;
    refreshToken.value = null;

    // Clear localStorage
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    localStorage.removeItem('rememberMe');

    // Redirect to login
    void router.push('/login');
  }

  function checkAuth() {
    const token = localStorage.getItem('accessToken');
    const userStr = localStorage.getItem('user');

    if (token && userStr) {
      try {
        const userData = JSON.parse(userStr);
        user.value = userData;
        accessToken.value = token;
        refreshToken.value = localStorage.getItem('refreshToken');
        return true;
      } catch {
        console.error('Failed to parse user data');
        logout();
        return false;
      }
    }

    return false;
  }

  async function refreshAuthToken() {
    const currentRefreshToken = refreshToken.value || localStorage.getItem('refreshToken');

    if (!currentRefreshToken) {
      logout();
      return false;
    }

    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 500));

      // Generate new tokens
      const newTokens: AuthTokens = {
        accessToken: 'simulated-jwt-token-' + Date.now(),
        refreshToken: 'simulated-refresh-token-' + Date.now(),
      };

      // Update tokens
      accessToken.value = newTokens.accessToken;
      refreshToken.value = newTokens.refreshToken;

      localStorage.setItem('accessToken', newTokens.accessToken);
      localStorage.setItem('refreshToken', newTokens.refreshToken);

      return true;
    } catch {
      logout();
      return false;
    }
  }

  return {
    // State
    user,
    accessToken,
    refreshToken,

    // Getters
    isAuthenticated,
    currentUser,
    isAdmin,

    // Actions
    login,
    logout,
    checkAuth,
    refreshAuthToken,
    setAuthData,
  };
});
