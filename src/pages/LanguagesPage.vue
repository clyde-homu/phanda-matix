<template>
  <q-page class="languages-page q-pa-lg">
    <!-- Page Header -->
    <div class="row q-mb-lg items-center">
      <div class="col">
        <h4 class="q-mt-none q-mb-sm">Languages</h4>
        <p class="text-grey-7">Manage languages and their settings</p>
      </div>
      <div class="col-auto">
        <q-btn color="primary" icon="add" label="Add Language" @click="showLanguageForm()" />
      </div>
    </div>

    <!-- Filters and Search -->
    <div class="row q-mb-lg q-col-gutter-md">
      <div class="col-12 col-md-6">
        <q-input v-model="searchQuery" filled placeholder="Search languages..." clearable>
          <template v-slot:prepend>
            <q-icon name="search" />
          </template>
        </q-input>
      </div>
      <div class="col-12 col-md-3">
        <q-select
          v-model="filterStatus"
          filled
          :options="filterOptions"
          label="Filter by status"
          emit-value
          map-options
        />
      </div>
      <div class="col-12 col-md-3">
        <q-select
          v-model="sortBy"
          filled
          :options="sortOptions"
          label="Sort by"
          emit-value
          map-options
        />
      </div>
    </div>

    <!-- Language List -->
    <LanguageList
      :languages="filteredLanguages"
      :loading="languageStore.loading"
      @edit="showLanguageForm"
      @toggle-lock="handleToggleLock"
      @view-levels="handleViewLevels"
      @delete="handleDelete"
    />

    <!-- Language Form Dialog -->
    <LanguageForm v-model="formDialogVisible" :language="selectedLanguage" @save="handleSave" />
  </q-page>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useQuasar } from 'quasar';
import { useLanguageStore } from 'src/stores/languages';
import type { Language } from 'src/stores/languages';
import LanguageList from 'src/components/languages/LanguageList.vue';
import LanguageForm from 'src/components/languages/LanguageForm.vue';

const router = useRouter();
const $q = useQuasar();
const languageStore = useLanguageStore();

// Reactive state
const searchQuery = ref('');
const filterStatus = ref('all');
const sortBy = ref('displayOrder');
const formDialogVisible = ref(false);
const selectedLanguage = ref<Language | null>(null);

// Filter options
const filterOptions = [
  { label: 'All Languages', value: 'all' },
  { label: 'Unlocked Only', value: 'unlocked' },
  { label: 'Locked Only', value: 'locked' },
];

// Sort options
const sortOptions = [
  { label: 'Display Order', value: 'displayOrder' },
  { label: 'Name', value: 'name' },
  { label: 'Number of Levels', value: 'levelsCount' },
];

// Computed
const filteredLanguages = computed(() => {
  let languages = [...languageStore.sortedLanguages];

  // Apply search filter
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase();
    languages = languages.filter(
      (lang) => lang.name.toLowerCase().includes(query) || lang.code.toLowerCase().includes(query),
    );
  }

  // Apply status filter
  if (filterStatus.value === 'unlocked') {
    languages = languages.filter((lang) => lang.isUnlocked);
  } else if (filterStatus.value === 'locked') {
    languages = languages.filter((lang) => !lang.isUnlocked);
  }

  // Apply sorting
  languages.sort((a, b) => {
    switch (sortBy.value) {
      case 'name':
        return a.name.localeCompare(b.name);
      case 'levelsCount':
        return (b.levelsCount || 0) - (a.levelsCount || 0);
      default:
        return a.displayOrder - b.displayOrder;
    }
  });

  return languages;
});

// Methods
function showLanguageForm(language?: Language) {
  selectedLanguage.value = language || null;
  formDialogVisible.value = true;
}

async function handleSave(data: Partial<Language>) {
  if (selectedLanguage.value) {
    // Edit existing language
    await languageStore.updateLanguage(selectedLanguage.value.id, data);
  } else {
    // Create new language
    await languageStore.createLanguage(data as Omit<Language, 'id' | 'createdAt' | 'updatedAt'>);
  }
}

async function handleToggleLock(language: Language) {
  await languageStore.toggleLanguageLock(language.id);
}

function handleViewLevels(language: Language) {
  languageStore.setCurrentLanguage(language);
  void router.push(`/languages/${language.id}/levels`);
}

function handleDelete(language: Language) {
  $q.dialog({
    title: 'Confirm Delete',
    message: `Are you sure you want to delete "${language.name}"? This action cannot be undone.`,
    cancel: true,
    persistent: true,
    color: 'negative',
  }).onOk(() => {
    void languageStore.deleteLanguage(language.id);
  });
}

// Lifecycle
onMounted(() => {
  // Check for action query parameter
  const action = router.currentRoute.value.query.action;
  if (action === 'new') {
    showLanguageForm();
  }

  // Load languages
  void languageStore.fetchLanguages();
});
</script>

<style lang="scss" scoped>
.languages-page {
  max-width: 1200px;
  margin: 0 auto;
}
</style>
