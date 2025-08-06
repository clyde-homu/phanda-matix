<template>
  <q-dialog v-model="dialogVisible" persistent>
    <q-card style="min-width: 600px">
      <q-card-section>
        <div class="text-h6">{{ isEditMode ? 'Edit Level' : 'Create New Level' }}</div>
      </q-card-section>

      <q-separator />

      <q-card-section>
        <q-form @submit="onSubmit" @reset="onReset" class="q-gutter-md">
          <q-input
            v-model="formData.name"
            label="Level Name"
            filled
            :rules="[
              (val) => !!val || 'Level name is required',
              (val) => val.length >= 2 || 'Name must be at least 2 characters',
            ]"
            hint="e.g., Greetings, Numbers, Colors"
          />

          <q-input
            v-model="formData.landmark"
            label="Landmark"
            filled
            :rules="[(val) => !!val || 'Landmark is required']"
            hint="A memorable location or icon for this level"
          />

          <q-input
            v-model.number="formData.displayOrder"
            type="number"
            label="Display Order"
            filled
            :rules="[
              (val) => (val !== null && val !== '') || 'Display order is required',
              (val) => val > 0 || 'Must be greater than 0',
            ]"
          />

          <div>
            <q-item-label class="q-mb-sm">Available Letters</q-item-label>
            <div class="row q-col-gutter-sm q-mb-sm">
              <div v-for="(letter, index) in formData.letters" :key="index" class="col-auto">
                <q-chip removable color="primary" text-color="white" @remove="removeLetter(index)">
                  {{ letter }}
                </q-chip>
              </div>
            </div>
            <div class="row q-col-gutter-sm items-center">
              <div class="col-auto">
                <q-input
                  v-model="newLetter"
                  label="Add Letter"
                  filled
                  dense
                  style="width: 100px"
                  @keyup.enter="addLetter"
                  :rules="[
                    (val) => !val || /^[A-Z]$/.test(val) || 'Must be a single uppercase letter',
                  ]"
                />
              </div>
              <div class="col-auto">
                <q-btn
                  icon="add"
                  color="primary"
                  round
                  dense
                  @click="addLetter"
                  :disable="!newLetter || !/^[A-Z]$/.test(newLetter)"
                />
              </div>
              <div class="col text-caption text-grey-7">
                Enter uppercase letters (A-Z) that players can use to form words
              </div>
            </div>
          </div>

          <div v-if="isEditMode">
            <q-item-label class="q-mb-sm">Target Words</q-item-label>
            <div class="text-body2 text-grey-7 q-mb-sm">
              Current words: {{ formData.targetWords.length }}
            </div>
            <q-btn
              label="Manage Words"
              color="secondary"
              icon="text_fields"
              @click="$emit('manage-words')"
            />
          </div>

          <div class="row q-gutter-sm justify-end q-mt-lg">
            <q-btn label="Cancel" color="grey" flat v-close-popup @click="onReset" />
            <q-btn label="Save" type="submit" color="primary" :loading="loading" />
          </div>
        </q-form>
      </q-card-section>
    </q-card>
  </q-dialog>
</template>

<script setup lang="ts">
import { ref, watch, computed } from 'vue';
import type { Level } from 'src/stores/levels';

interface Props {
  modelValue: boolean;
  level?: Level | null;
  languageId: string;
}

const props = defineProps<Props>();

const emit = defineEmits<{
  'update:modelValue': [value: boolean];
  save: [data: Partial<Level>];
  'manage-words': [];
}>();

const dialogVisible = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value),
});

const isEditMode = computed(() => !!props.level);

const loading = ref(false);
const newLetter = ref('');

const defaultFormData = () => ({
  name: '',
  landmark: '',
  displayOrder: 1,
  letters: [] as string[],
  targetWords: [] as string[],
});

const formData = ref(defaultFormData());

watch(
  () => props.level,
  (newLevel) => {
    if (newLevel) {
      formData.value = {
        name: newLevel.name,
        landmark: newLevel.landmark,
        displayOrder: newLevel.displayOrder,
        letters: [...newLevel.letters],
        targetWords: [...newLevel.targetWords],
      };
    } else {
      formData.value = defaultFormData();
    }
  },
  { immediate: true },
);

const addLetter = () => {
  const letter = newLetter.value.toUpperCase();
  if (letter && /^[A-Z]$/.test(letter) && !formData.value.letters.includes(letter)) {
    formData.value.letters.push(letter);
    newLetter.value = '';
  }
};

const removeLetter = (index: number) => {
  formData.value.letters.splice(index, 1);
};

const onSubmit = async () => {
  loading.value = true;

  try {
    await new Promise((resolve) => setTimeout(resolve, 500)); // Simulate API delay

    const levelData: Partial<Level> = {
      ...formData.value,
      languageId: props.languageId,
    };

    emit('save', levelData);
    dialogVisible.value = false;
  } finally {
    loading.value = false;
  }
};

const onReset = () => {
  formData.value = defaultFormData();
  newLetter.value = '';
};
</script>
