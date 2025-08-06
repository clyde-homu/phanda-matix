<template>
  <q-dialog v-model="dialogVisible" persistent>
    <q-card style="min-width: 600px; max-width: 800px">
      <q-card-section>
        <div class="text-h6">Manage Words - {{ level?.name }}</div>
        <div class="text-caption text-grey-7">Available letters: {{ availableLetters }}</div>
      </q-card-section>

      <q-separator />

      <q-card-section>
        <!-- Current Words -->
        <div class="q-mb-lg">
          <div class="text-subtitle1 q-mb-sm">Current Words ({{ currentWords.length }})</div>
          <div v-if="currentWords.length === 0" class="text-grey-6">No words added yet</div>
          <div v-else class="row q-gutter-sm">
            <q-chip
              v-for="word in currentWords"
              :key="word"
              removable
              color="primary"
              text-color="white"
              @remove="removeWord(word)"
            >
              {{ word }}
            </q-chip>
          </div>
        </div>

        <!-- Add New Words -->
        <div class="q-mb-lg">
          <div class="text-subtitle1 q-mb-sm">Add New Words</div>
          <q-input
            v-model="newWordsText"
            type="textarea"
            filled
            rows="4"
            placeholder="Enter words (one per line or separated by commas)"
            hint="Words must use only the available letters"
          />
          <div class="row q-mt-sm q-gutter-sm">
            <q-btn
              label="Validate & Add"
              color="primary"
              icon="check"
              @click="validateAndAddWords"
              :disable="!newWordsText.trim()"
            />
            <q-btn label="Clear" color="grey" flat @click="newWordsText = ''" />
          </div>
        </div>

        <!-- Validation Results -->
        <div v-if="validationResults.length > 0" class="q-mb-lg">
          <div class="text-subtitle1 q-mb-sm">Validation Results</div>
          <q-list bordered separator>
            <q-item
              v-for="result in validationResults"
              :key="result.word"
              :class="result.valid ? '' : 'bg-red-1'"
            >
              <q-item-section avatar>
                <q-icon
                  :name="result.valid ? 'check_circle' : 'cancel'"
                  :color="result.valid ? 'positive' : 'negative'"
                />
              </q-item-section>
              <q-item-section>
                <q-item-label>{{ result.word }}</q-item-label>
                <q-item-label v-if="!result.valid" caption class="text-negative">
                  {{ result.reason }}
                </q-item-label>
              </q-item-section>
            </q-item>
          </q-list>
        </div>

        <!-- Quick Add Common Words -->
        <div>
          <div class="text-subtitle1 q-mb-sm">Quick Add</div>
          <div class="text-caption text-grey-7 q-mb-sm">
            Suggested words based on available letters:
          </div>
          <div class="row q-gutter-sm">
            <q-chip
              v-for="word in suggestedWords"
              :key="word"
              clickable
              outline
              color="primary"
              @click="addWord(word)"
              :disable="currentWords.includes(word)"
            >
              {{ word }}
              <q-tooltip v-if="currentWords.includes(word)"> Already added </q-tooltip>
            </q-chip>
          </div>
        </div>
      </q-card-section>

      <q-separator />

      <q-card-actions align="right">
        <q-btn label="Cancel" color="grey" flat @click="onCancel" />
        <q-btn label="Save Changes" color="primary" :loading="loading" @click="onSave" />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { useQuasar } from 'quasar';
import type { Level } from 'src/stores/levels';

interface Props {
  modelValue: boolean;
  level: Level | null;
}

interface ValidationResult {
  word: string;
  valid: boolean;
  reason?: string;
}

const props = defineProps<Props>();
const emit = defineEmits<{
  'update:modelValue': [value: boolean];
  save: [words: string[]];
}>();

const $q = useQuasar();

const dialogVisible = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value),
});

const loading = ref(false);
const currentWords = ref<string[]>([]);
const newWordsText = ref('');
const validationResults = ref<ValidationResult[]>([]);

const availableLetters = computed(() => props.level?.letters.join(', ') || '');

// Suggested words based on available letters (simplified)
const suggestedWords = computed(() => {
  if (!props.level) return [];

  const letters = props.level.letters.join('').toLowerCase();
  const suggestions: string[] = [];

  // This is a simplified suggestion system
  // In a real app, you'd have a dictionary API
  if (letters.includes('h') && letters.includes('i')) {
    suggestions.push('hi');
  }
  if (
    letters.includes('h') &&
    letters.includes('e') &&
    letters.includes('l') &&
    letters.includes('o')
  ) {
    suggestions.push('hello', 'hole', 'hell');
  }
  if (letters.includes('o') && letters.includes('n') && letters.includes('e')) {
    suggestions.push('one', 'on');
  }
  if (letters.includes('t') && letters.includes('w') && letters.includes('o')) {
    suggestions.push('two', 'to', 'tow');
  }

  return suggestions.filter((word) => !currentWords.value.includes(word));
});

watch(
  () => props.level,
  (newLevel) => {
    if (newLevel) {
      currentWords.value = [...newLevel.targetWords];
    }
  },
);

const validateWord = (word: string): ValidationResult => {
  if (!props.level) {
    return { word, valid: false, reason: 'No level selected' };
  }

  const cleanWord = word.trim().toLowerCase();

  if (!cleanWord) {
    return { word, valid: false, reason: 'Empty word' };
  }

  if (currentWords.value.includes(cleanWord)) {
    return { word: cleanWord, valid: false, reason: 'Word already exists' };
  }

  // Check if all letters in the word are available
  const availableLettersLower = props.level.letters.map((l) => l.toLowerCase());
  const letterCounts = new Map<string, number>();

  // Count available letters
  for (const letter of availableLettersLower) {
    letterCounts.set(letter, (letterCounts.get(letter) || 0) + 1);
  }

  // Check word letters
  for (const letter of cleanWord) {
    const count = letterCounts.get(letter) || 0;
    if (count === 0) {
      return {
        word: cleanWord,
        valid: false,
        reason: `Letter '${letter.toUpperCase()}' is not available`,
      };
    }
    letterCounts.set(letter, count - 1);
  }

  return { word: cleanWord, valid: true };
};

const addWord = (word: string) => {
  const validation = validateWord(word);
  if (validation.valid) {
    currentWords.value.push(word.trim().toLowerCase());
    $q.notify({
      type: 'positive',
      message: `Added word: ${word}`,
      position: 'top',
    });
  }
};

const removeWord = (word: string) => {
  const index = currentWords.value.indexOf(word);
  if (index > -1) {
    currentWords.value.splice(index, 1);
  }
};

const validateAndAddWords = () => {
  const words = newWordsText.value
    .split(/[\n,]+/)
    .map((w) => w.trim())
    .filter((w) => w.length > 0);

  validationResults.value = words.map((word) => validateWord(word));

  const validWords = validationResults.value.filter((r) => r.valid).map((r) => r.word);

  validWords.forEach((word) => {
    if (!currentWords.value.includes(word)) {
      currentWords.value.push(word);
    }
  });

  if (validWords.length > 0) {
    $q.notify({
      type: 'positive',
      message: `Added ${validWords.length} valid word(s)`,
      position: 'top',
    });
    newWordsText.value = '';
  }
};

const onCancel = () => {
  validationResults.value = [];
  newWordsText.value = '';
  dialogVisible.value = false;
};

const onSave = async () => {
  loading.value = true;
  try {
    await new Promise((resolve) => setTimeout(resolve, 500)); // Simulate API delay
    emit('save', currentWords.value);
    dialogVisible.value = false;
  } finally {
    loading.value = false;
  }
};
</script>
