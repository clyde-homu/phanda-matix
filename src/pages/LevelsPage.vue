<template>
  <q-page class="levels-page q-pa-lg">
    <!-- Page Header -->
    <div class="row q-mb-lg items-center">
      <div class="col">
        <div class="row items-center q-gutter-sm">
          <q-btn flat round icon="arrow_back" @click="$router.push('/languages')" />
          <div>
            <h4 class="q-my-none">
              <span class="text-h4 q-mr-sm">{{ currentLanguage?.flag }}</span>
              {{ currentLanguage?.name }} Levels
            </h4>
            <p class="text-grey-7 q-mb-none">Manage levels and their word lists</p>
          </div>
        </div>
      </div>
      <div class="col-auto">
        <q-btn color="primary" icon="add" label="Create Level" @click="showLevelForm()" />
      </div>
    </div>

    <!-- Statistics -->
    <div class="row q-col-gutter-md q-mb-lg">
      <div class="col-12 col-sm-4">
        <q-card>
          <q-card-section>
            <div class="text-h6">{{ levels.length }}</div>
            <div class="text-caption text-grey-7">Total Levels</div>
          </q-card-section>
        </q-card>
      </div>
      <div class="col-12 col-sm-4">
        <q-card>
          <q-card-section>
            <div class="text-h6">{{ totalWords }}</div>
            <div class="text-caption text-grey-7">Total Words</div>
          </q-card-section>
        </q-card>
      </div>
      <div class="col-12 col-sm-4">
        <q-card>
          <q-card-section>
            <div class="text-h6">{{ averageCompletion }}%</div>
            <div class="text-caption text-grey-7">Average Completion</div>
          </q-card-section>
        </q-card>
      </div>
    </div>

    <!-- Search and Filter -->
    <div class="row q-mb-lg q-col-gutter-md">
      <div class="col-12 col-md-8">
        <q-input v-model="searchQuery" filled placeholder="Search levels..." clearable>
          <template v-slot:prepend>
            <q-icon name="search" />
          </template>
        </q-input>
      </div>
      <div class="col-12 col-md-4">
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

    <!-- Level List -->
    <LevelList
      :levels="filteredLevels"
      :loading="levelStore.loading"
      @edit="showLevelForm"
      @manage-words="showWordManager"
      @duplicate="handleDuplicate"
      @delete="handleDelete"
      @reorder="handleReorder"
    />

    <!-- Level Form Dialog -->
    <LevelForm
      v-model="formDialogVisible"
      :level="selectedLevel"
      :language-id="languageId"
      @save="handleSave"
      @manage-words="showWordManager(selectedLevel)"
    />

    <!-- Word Manager Dialog -->
    <WordManager v-model="wordManagerVisible" :level="selectedLevel" @save="handleSaveWords" />
  </q-page>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useQuasar } from 'quasar';
import { useLanguageStore } from 'src/stores/languages';
import { useLevelStore } from 'src/stores/levels';
import type { Level } from 'src/stores/levels';
import LevelList from 'src/components/levels/LevelList.vue';
import LevelForm from 'src/components/levels/LevelForm.vue';
import WordManager from 'src/components/levels/WordManager.vue';

const route = useRoute();
const router = useRouter();
const $q = useQuasar();
const languageStore = useLanguageStore();
const levelStore = useLevelStore();

// Get language ID from route
const languageId = computed(() => route.params.languageId as string);

// Reactive state
const searchQuery = ref('');
const sortBy = ref('displayOrder');
const formDialogVisible = ref(false);
const wordManagerVisible = ref(false);
const selectedLevel = ref<Level | null>(null);

// Current language
const currentLanguage = computed(() => languageStore.languageById(languageId.value));

// Levels for current language
const levels = computed(() => levelStore.levelsByLanguage(languageId.value));

// Statistics
const totalWords = computed(() =>
  levels.value.reduce((sum, level) => sum + level.targetWords.length, 0),
);

const averageCompletion = computed(() => {
  const completionRates = levels.value
    .map((level) => level.completionRate || 0)
    .filter((rate) => rate > 0);

  if (completionRates.length === 0) return 0;

  const average = completionRates.reduce((sum, rate) => sum + rate, 0) / completionRates.length;
  return Math.round(average);
});

// Sort options
const sortOptions = [
  { label: 'Display Order', value: 'displayOrder' },
  { label: 'Name', value: 'name' },
  { label: 'Number of Words', value: 'wordsCount' },
  { label: 'Completion Rate', value: 'completionRate' },
];

// Filtered levels
const filteredLevels = computed(() => {
  let filtered = [...levels.value];

  // Apply search filter
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase();
    filtered = filtered.filter(
      (level) =>
        level.name.toLowerCase().includes(query) || level.landmark.toLowerCase().includes(query),
    );
  }

  // Apply sorting
  filtered.sort((a, b) => {
    switch (sortBy.value) {
      case 'name':
        return a.name.localeCompare(b.name);
      case 'wordsCount':
        return b.targetWords.length - a.targetWords.length;
      case 'completionRate':
        return (b.completionRate || 0) - (a.completionRate || 0);
      default:
        return a.displayOrder - b.displayOrder;
    }
  });

  return filtered;
});

// Methods
function showLevelForm(level?: Level) {
  selectedLevel.value = level || null;
  formDialogVisible.value = true;
}

function showWordManager(level: Level | null) {
  if (!level) return;
  selectedLevel.value = level;
  wordManagerVisible.value = true;
}

async function handleSave(data: Partial<Level>) {
  if (selectedLevel.value) {
    // Edit existing level
    await levelStore.updateLevel(selectedLevel.value.id, data);
  } else {
    // Create new level
    await levelStore.createLevel({
      ...data,
      languageId: languageId.value,
    } as Omit<Level, 'id' | 'createdAt' | 'updatedAt'>);
  }
}

async function handleSaveWords(words: string[]) {
  if (selectedLevel.value) {
    await levelStore.updateLevelWords(selectedLevel.value.id, words);
  }
}

async function handleDuplicate(level: Level) {
  const newName = `${level.name} (Copy)`;
  await levelStore.createLevel({
    languageId: level.languageId,
    name: newName,
    landmark: level.landmark,
    displayOrder: levels.value.length + 1,
    letters: [...level.letters],
    targetWords: [...level.targetWords],
  });
}

function handleDelete(level: Level) {
  $q.dialog({
    title: 'Confirm Delete',
    message: `Are you sure you want to delete "${level.name}"? This action cannot be undone.`,
    cancel: true,
    persistent: true,
    color: 'negative',
  }).onOk(() => {
    void levelStore.deleteLevel(level.id);
  });
}

async function handleReorder(levelIds: string[]) {
  await levelStore.reorderLevels(languageId.value, levelIds);
}

// Lifecycle
onMounted(() => {
  if (!currentLanguage.value) {
    $q.notify({
      type: 'negative',
      message: 'Language not found',
      position: 'top',
    });
    void router.push('/languages');
    return;
  }

  // Load levels for this language
  void levelStore.fetchLevelsByLanguage(languageId.value);
});
</script>

<style lang="scss" scoped>
.levels-page {
  max-width: 1200px;
  margin: 0 auto;
}
</style>
