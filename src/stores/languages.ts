import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { Notify } from 'quasar';

export interface Language {
  id: string;
  name: string;
  code: string;
  flag: string;
  color: string;
  isUnlocked: boolean;
  displayOrder: number;
  levelsCount?: number;
  createdAt?: string;
  updatedAt?: string;
}

// Simulated languages data for development
const SIMULATED_LANGUAGES: Language[] = [
  {
    id: 'lang-001',
    name: 'English',
    code: 'en',
    flag: '🇬🇧',
    color: '#FF6B6B',
    isUnlocked: true,
    displayOrder: 1,
    levelsCount: 125,
  },
  {
    id: 'lang-002',
    name: 'Spanish',
    code: 'es',
    flag: '🇪🇸',
    color: '#4ECDC4',
    isUnlocked: true,
    displayOrder: 2,
    levelsCount: 98,
  },
  {
    id: 'lang-003',
    name: 'French',
    code: 'fr',
    flag: '🇫🇷',
    color: '#45B7D1',
    isUnlocked: false,
    displayOrder: 3,
    levelsCount: 87,
  },
  {
    id: 'lang-004',
    name: 'German',
    code: 'de',
    flag: '🇩🇪',
    color: '#F7B731',
    isUnlocked: false,
    displayOrder: 4,
    levelsCount: 76,
  },
  {
    id: 'lang-005',
    name: 'Italian',
    code: 'it',
    flag: '🇮🇹',
    color: '#5F27CD',
    isUnlocked: false,
    displayOrder: 5,
    levelsCount: 65,
  },
];

export const useLanguageStore = defineStore('languages', () => {
  // State
  const languages = ref<Language[]>([]);
  const currentLanguage = ref<Language | null>(null);
  const loading = ref(false);
  const error = ref<string | null>(null);

  // Getters
  const sortedLanguages = computed(() =>
    [...languages.value].sort((a, b) => a.displayOrder - b.displayOrder),
  );

  const unlockedLanguages = computed(() => languages.value.filter((lang) => lang.isUnlocked));

  const languageById = computed(
    () => (id: string) => languages.value.find((lang) => lang.id === id),
  );

  // Actions
  async function fetchLanguages() {
    loading.value = true;
    error.value = null;

    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Use simulated data
      languages.value = [...SIMULATED_LANGUAGES];

      return { success: true };
    } catch (err: unknown) {
      error.value = err instanceof Error ? err.message : 'Failed to fetch languages';
      Notify.create({
        type: 'negative',
        message: 'Failed to load languages',
        position: 'top',
      });
      return { success: false };
    } finally {
      loading.value = false;
    }
  }

  async function createLanguage(languageData: Omit<Language, 'id' | 'createdAt' | 'updatedAt'>) {
    loading.value = true;
    error.value = null;

    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 800));

      // Create new language
      const newLanguage: Language = {
        ...languageData,
        id: 'lang-' + Date.now(),
        levelsCount: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      languages.value.push(newLanguage);

      Notify.create({
        type: 'positive',
        message: `Language "${newLanguage.name}" created successfully`,
        position: 'top',
      });

      return { success: true, data: newLanguage };
    } catch (err: unknown) {
      error.value = err instanceof Error ? err.message : 'Failed to create language';
      Notify.create({
        type: 'negative',
        message: 'Failed to create language',
        position: 'top',
      });
      return { success: false };
    } finally {
      loading.value = false;
    }
  }

  async function updateLanguage(id: string, updates: Partial<Language>) {
    loading.value = true;
    error.value = null;

    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 800));

      const index = languages.value.findIndex((lang) => lang.id === id);
      if (index === -1) {
        throw new Error('Language not found');
      }

      // Update language
      languages.value[index] = {
        ...languages.value[index],
        ...updates,
        updatedAt: new Date().toISOString(),
      } as Language;

      Notify.create({
        type: 'positive',
        message: 'Language updated successfully',
        position: 'top',
      });

      return { success: true, data: languages.value[index] };
    } catch (err: unknown) {
      error.value = err instanceof Error ? err.message : 'Failed to update language';
      Notify.create({
        type: 'negative',
        message: 'Failed to update language',
        position: 'top',
      });
      return { success: false };
    } finally {
      loading.value = false;
    }
  }

  async function deleteLanguage(id: string) {
    loading.value = true;
    error.value = null;

    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 800));

      const index = languages.value.findIndex((lang) => lang.id === id);
      if (index === -1) {
        throw new Error('Language not found');
      }

      const deletedLanguage = languages.value[index];
      languages.value.splice(index, 1);

      Notify.create({
        type: 'positive',
        message: `Language "${deletedLanguage?.name}" deleted successfully`,
        position: 'top',
      });

      return { success: true };
    } catch (err: unknown) {
      error.value = err instanceof Error ? err.message : 'Failed to delete language';
      Notify.create({
        type: 'negative',
        message: 'Failed to delete language',
        position: 'top',
      });
      return { success: false };
    } finally {
      loading.value = false;
    }
  }

  async function toggleLanguageLock(id: string) {
    const language = languages.value.find((lang) => lang.id === id);
    if (!language) return { success: false };

    return updateLanguage(id, { isUnlocked: !language.isUnlocked });
  }

  function setCurrentLanguage(language: Language | null) {
    currentLanguage.value = language;
  }

  return {
    // State
    languages,
    currentLanguage,
    loading,
    error,

    // Getters
    sortedLanguages,
    unlockedLanguages,
    languageById,

    // Actions
    fetchLanguages,
    createLanguage,
    updateLanguage,
    deleteLanguage,
    toggleLanguageLock,
    setCurrentLanguage,
  };
});
