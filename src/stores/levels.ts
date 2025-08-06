import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { Notify } from 'quasar';

export interface Level {
  id: string;
  languageId: string;
  name: string;
  landmark: string;
  displayOrder: number;
  letters: string[];
  targetWords: string[];
  isCompleted?: boolean;
  completionRate?: number;
  createdAt?: string;
  updatedAt?: string;
}

// Simulated levels data for development
const SIMULATED_LEVELS: Record<string, Level[]> = {
  'lang-001': [
    // English levels
    {
      id: 'level-001',
      languageId: 'lang-001',
      name: 'Greetings',
      landmark: 'Big Ben',
      displayOrder: 1,
      letters: ['H', 'E', 'L', 'O'],
      targetWords: ['hello', 'hey', 'hi'],
      completionRate: 85,
    },
    {
      id: 'level-002',
      languageId: 'lang-001',
      name: 'Numbers',
      landmark: 'Tower Bridge',
      displayOrder: 2,
      letters: ['O', 'N', 'E', 'T', 'W'],
      targetWords: ['one', 'two', 'ten'],
      completionRate: 72,
    },
    {
      id: 'level-003',
      languageId: 'lang-001',
      name: 'Colors',
      landmark: 'Stonehenge',
      displayOrder: 3,
      letters: ['R', 'E', 'D', 'B', 'L', 'U'],
      targetWords: ['red', 'blue', 'green'],
      completionRate: 65,
    },
  ],
  'lang-002': [
    // Spanish levels
    {
      id: 'level-004',
      languageId: 'lang-002',
      name: 'Saludos',
      landmark: 'Sagrada Familia',
      displayOrder: 1,
      letters: ['H', 'O', 'L', 'A'],
      targetWords: ['hola', 'ola'],
      completionRate: 90,
    },
    {
      id: 'level-005',
      languageId: 'lang-002',
      name: 'Números',
      landmark: 'Alhambra',
      displayOrder: 2,
      letters: ['U', 'N', 'O', 'D', 'S'],
      targetWords: ['uno', 'dos'],
      completionRate: 78,
    },
  ],
};

export const useLevelStore = defineStore('levels', () => {
  // State
  const levels = ref<Level[]>([]);
  const currentLevel = ref<Level | null>(null);
  const loading = ref(false);
  const error = ref<string | null>(null);

  // Getters
  const levelsByLanguage = computed(
    () => (languageId: string) =>
      levels.value
        .filter((level) => level.languageId === languageId)
        .sort((a, b) => a.displayOrder - b.displayOrder),
  );

  const levelById = computed(() => (id: string) => levels.value.find((level) => level.id === id));

  const totalLevels = computed(() => levels.value.length);

  // Actions
  async function fetchLevelsByLanguage(languageId: string) {
    loading.value = true;
    error.value = null;

    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 800));

      // Use simulated data
      const languageLevels = SIMULATED_LEVELS[languageId] || [];

      // Update levels array - remove existing levels for this language and add new ones
      levels.value = levels.value.filter((level) => level.languageId !== languageId);
      levels.value.push(...languageLevels);

      return { success: true, data: languageLevels };
    } catch (err: unknown) {
      error.value = err instanceof Error ? err.message : 'Failed to fetch levels';
      Notify.create({
        type: 'negative',
        message: 'Failed to load levels',
        position: 'top',
      });
      return { success: false };
    } finally {
      loading.value = false;
    }
  }

  async function createLevel(levelData: Omit<Level, 'id' | 'createdAt' | 'updatedAt'>) {
    loading.value = true;
    error.value = null;

    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 800));

      // Create new level
      const newLevel: Level = {
        ...levelData,
        id: 'level-' + Date.now(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      levels.value.push(newLevel);

      Notify.create({
        type: 'positive',
        message: `Level "${newLevel.name}" created successfully`,
        position: 'top',
      });

      return { success: true, data: newLevel };
    } catch (err: unknown) {
      error.value = err instanceof Error ? err.message : 'Failed to create level';
      Notify.create({
        type: 'negative',
        message: 'Failed to create level',
        position: 'top',
      });
      return { success: false };
    } finally {
      loading.value = false;
    }
  }

  async function updateLevel(id: string, updates: Partial<Level>) {
    loading.value = true;
    error.value = null;

    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 800));

      const index = levels.value.findIndex((level) => level.id === id);
      if (index === -1) {
        throw new Error('Level not found');
      }

      // Update level
      levels.value[index] = {
        ...levels.value[index],
        ...updates,
        updatedAt: new Date().toISOString(),
      } as Level;

      Notify.create({
        type: 'positive',
        message: 'Level updated successfully',
        position: 'top',
      });

      return { success: true, data: levels.value[index] };
    } catch (err: unknown) {
      error.value = err instanceof Error ? err.message : 'Failed to update level';
      Notify.create({
        type: 'negative',
        message: 'Failed to update level',
        position: 'top',
      });
      return { success: false };
    } finally {
      loading.value = false;
    }
  }

  async function updateLevelWords(id: string, words: string[]) {
    return updateLevel(id, { targetWords: words });
  }

  async function deleteLevel(id: string) {
    loading.value = true;
    error.value = null;

    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 800));

      const index = levels.value.findIndex((level) => level.id === id);
      if (index === -1) {
        throw new Error('Level not found');
      }

      const deletedLevel = levels.value[index];
      levels.value.splice(index, 1);

      Notify.create({
        type: 'positive',
        message: `Level "${deletedLevel?.name}" deleted successfully`,
        position: 'top',
      });

      return { success: true };
    } catch (err: unknown) {
      error.value = err instanceof Error ? err.message : 'Failed to delete level';
      Notify.create({
        type: 'negative',
        message: 'Failed to delete level',
        position: 'top',
      });
      return { success: false };
    } finally {
      loading.value = false;
    }
  }

  async function reorderLevels(languageId: string, levelIds: string[]) {
    loading.value = true;
    error.value = null;

    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 800));

      // Update display order for each level
      levelIds.forEach((levelId, index) => {
        const level = levels.value.find((l) => l.id === levelId);
        if (level) {
          level.displayOrder = index + 1;
        }
      });

      Notify.create({
        type: 'positive',
        message: 'Level order updated successfully',
        position: 'top',
      });

      return { success: true };
    } catch (err: unknown) {
      error.value = err instanceof Error ? err.message : 'Failed to reorder levels';
      Notify.create({
        type: 'negative',
        message: 'Failed to reorder levels',
        position: 'top',
      });
      return { success: false };
    } finally {
      loading.value = false;
    }
  }

  function setCurrentLevel(level: Level | null) {
    currentLevel.value = level;
  }

  return {
    // State
    levels,
    currentLevel,
    loading,
    error,

    // Getters
    levelsByLanguage,
    levelById,
    totalLevels,

    // Actions
    fetchLevelsByLanguage,
    createLevel,
    updateLevel,
    updateLevelWords,
    deleteLevel,
    reorderLevels,
    setCurrentLevel,
  };
});
