import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { Notify } from 'quasar';

export interface User {
  id: string;
  username: string;
  email: string;
  avatar?: string;
  createdAt: string;
  lastActiveAt: string;
  stats: {
    totalGamesPlayed: number;
    totalWordsCompleted: number;
    averageAccuracy: number;
    preferredLanguage: string;
    currentStreak: number;
  };
  progress: {
    languageId: string;
    currentLevelId: string;
    completedLevels: string[];
  }[];
}

// Simulated users data for development
const SIMULATED_USERS: User[] = [
  {
    id: 'user-001',
    username: 'john_doe',
    email: 'john.doe@example.com',
    avatar: 'https://i.pravatar.cc/150?img=1',
    createdAt: '2024-01-15T10:00:00Z',
    lastActiveAt: '2024-03-20T15:30:00Z',
    stats: {
      totalGamesPlayed: 152,
      totalWordsCompleted: 1245,
      averageAccuracy: 87.5,
      preferredLanguage: 'English',
      currentStreak: 7,
    },
    progress: [
      {
        languageId: 'lang-001',
        currentLevelId: 'level-003',
        completedLevels: ['level-001', 'level-002'],
      },
    ],
  },
  {
    id: 'user-002',
    username: 'jane_smith',
    email: 'jane.smith@example.com',
    avatar: 'https://i.pravatar.cc/150?img=5',
    createdAt: '2024-02-01T08:00:00Z',
    lastActiveAt: '2024-03-19T18:45:00Z',
    stats: {
      totalGamesPlayed: 89,
      totalWordsCompleted: 672,
      averageAccuracy: 92.3,
      preferredLanguage: 'Spanish',
      currentStreak: 3,
    },
    progress: [
      {
        languageId: 'lang-002',
        currentLevelId: 'level-005',
        completedLevels: ['level-004'],
      },
    ],
  },
  {
    id: 'user-003',
    username: 'alex_wilson',
    email: 'alex.wilson@example.com',
    avatar: 'https://i.pravatar.cc/150?img=3',
    createdAt: '2024-01-20T12:00:00Z',
    lastActiveAt: '2024-03-21T09:15:00Z',
    stats: {
      totalGamesPlayed: 234,
      totalWordsCompleted: 1876,
      averageAccuracy: 78.9,
      preferredLanguage: 'French',
      currentStreak: 12,
    },
    progress: [
      {
        languageId: 'lang-001',
        currentLevelId: 'level-002',
        completedLevels: ['level-001'],
      },
      {
        languageId: 'lang-003',
        currentLevelId: 'level-001',
        completedLevels: [],
      },
    ],
  },
];

export const useUserStore = defineStore('users', () => {
  // State
  const users = ref<User[]>([]);
  const currentUser = ref<User | null>(null);
  const loading = ref(false);
  const error = ref<string | null>(null);
  const searchQuery = ref('');
  const sortBy = ref<'username' | 'lastActiveAt' | 'totalGamesPlayed'>('lastActiveAt');
  const sortOrder = ref<'asc' | 'desc'>('desc');

  // Getters
  const filteredUsers = computed(() => {
    let filtered = [...users.value];

    // Apply search filter
    if (searchQuery.value) {
      const query = searchQuery.value.toLowerCase();
      filtered = filtered.filter(
        (user) =>
          user.username.toLowerCase().includes(query) || user.email.toLowerCase().includes(query),
      );
    }

    // Apply sorting
    filtered.sort((a, b) => {
      let aVal: string | number;
      let bVal: string | number;

      switch (sortBy.value) {
        case 'username':
          aVal = a.username.toLowerCase();
          bVal = b.username.toLowerCase();
          break;
        case 'lastActiveAt':
          aVal = new Date(a.lastActiveAt).getTime();
          bVal = new Date(b.lastActiveAt).getTime();
          break;
        case 'totalGamesPlayed':
          aVal = a.stats.totalGamesPlayed;
          bVal = b.stats.totalGamesPlayed;
          break;
      }

      if (sortOrder.value === 'asc') {
        return aVal < bVal ? -1 : aVal > bVal ? 1 : 0;
      } else {
        return aVal > bVal ? -1 : aVal < bVal ? 1 : 0;
      }
    });

    return filtered;
  });

  const totalUsers = computed(() => users.value.length);

  const activeUsers = computed(() => {
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

    return users.value.filter((user) => new Date(user.lastActiveAt) > oneWeekAgo).length;
  });

  const userStats = computed(() => ({
    total: totalUsers.value,
    active: activeUsers.value,
    totalGamesPlayed: users.value.reduce((sum, user) => sum + user.stats.totalGamesPlayed, 0),
    averageAccuracy:
      users.value.reduce((sum, user) => sum + user.stats.averageAccuracy, 0) / users.value.length ||
      0,
  }));

  const userById = computed(() => (id: string) => users.value.find((user) => user.id === id));

  // Actions
  async function fetchUsers() {
    loading.value = true;
    error.value = null;

    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Use simulated data
      users.value = [...SIMULATED_USERS];

      return { success: true };
    } catch (err: unknown) {
      error.value = err instanceof Error ? err.message : 'Failed to fetch users';
      Notify.create({
        type: 'negative',
        message: 'Failed to load users',
        position: 'top',
      });
      return { success: false };
    } finally {
      loading.value = false;
    }
  }

  async function fetchUserById(id: string) {
    loading.value = true;
    error.value = null;

    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 800));

      const user = SIMULATED_USERS.find((u) => u.id === id);
      if (!user) {
        throw new Error('User not found');
      }

      // Update user in the list
      const index = users.value.findIndex((u) => u.id === id);
      if (index === -1) {
        users.value.push(user);
      } else {
        users.value[index] = user;
      }

      currentUser.value = user;

      return { success: true, data: user };
    } catch (err: unknown) {
      error.value = err instanceof Error ? err.message : 'Failed to fetch user';
      Notify.create({
        type: 'negative',
        message: 'Failed to load user details',
        position: 'top',
      });
      return { success: false };
    } finally {
      loading.value = false;
    }
  }

  async function updateUser(id: string, updates: Partial<User>) {
    loading.value = true;
    error.value = null;

    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 800));

      const index = users.value.findIndex((user) => user.id === id);
      if (index === -1) {
        throw new Error('User not found');
      }

      // Update user
      users.value[index] = {
        ...users.value[index],
        ...updates,
      } as User;

      Notify.create({
        type: 'positive',
        message: 'User updated successfully',
        position: 'top',
      });

      return { success: true, data: users.value[index] };
    } catch (err: unknown) {
      error.value = err instanceof Error ? err.message : 'Failed to update user';
      Notify.create({
        type: 'negative',
        message: 'Failed to update user',
        position: 'top',
      });
      return { success: false };
    } finally {
      loading.value = false;
    }
  }

  function setSearchQuery(query: string) {
    searchQuery.value = query;
  }

  function setSorting(field: typeof sortBy.value, order?: typeof sortOrder.value) {
    sortBy.value = field;
    if (order) {
      sortOrder.value = order;
    }
  }

  function clearCurrentUser() {
    currentUser.value = null;
  }

  return {
    // State
    users,
    currentUser,
    loading,
    error,
    searchQuery,
    sortBy,
    sortOrder,

    // Getters
    filteredUsers,
    totalUsers,
    activeUsers,
    userStats,
    userById,

    // Actions
    fetchUsers,
    fetchUserById,
    updateUser,
    setSearchQuery,
    setSorting,
    clearCurrentUser,
  };
});
