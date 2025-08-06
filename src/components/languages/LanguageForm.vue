<template>
  <q-dialog v-model="dialogVisible" persistent>
    <q-card style="min-width: 500px">
      <q-card-section>
        <div class="text-h6">{{ isEditMode ? 'Edit Language' : 'Add New Language' }}</div>
      </q-card-section>

      <q-separator />

      <q-card-section>
        <q-form @submit="onSubmit" @reset="onReset" class="q-gutter-md">
          <q-input
            v-model="formData.name"
            label="Language Name"
            filled
            :rules="[
              (val) => !!val || 'Language name is required',
              (val) => val.length >= 2 || 'Name must be at least 2 characters',
            ]"
          />

          <q-input
            v-model="formData.code"
            label="Language Code"
            filled
            hint="ISO 639-1 code (e.g., en, es, fr)"
            :rules="[
              (val) => !!val || 'Language code is required',
              (val) => /^[a-z]{2}$/.test(val) || 'Must be 2 lowercase letters',
            ]"
          />

          <div class="row q-col-gutter-md">
            <div class="col-6">
              <q-input
                v-model="formData.flag"
                label="Flag Emoji"
                filled
                hint="Country flag emoji"
                :rules="[(val) => !!val || 'Flag is required']"
              >
                <template v-slot:prepend>
                  <div class="text-h5">{{ formData.flag || '🏳️' }}</div>
                </template>
              </q-input>
            </div>

            <div class="col-6">
              <q-input
                v-model="formData.displayOrder"
                type="number"
                label="Display Order"
                filled
                :rules="[
                  (val) => (val !== null && val !== '') || 'Display order is required',
                  (val) => val > 0 || 'Must be greater than 0',
                ]"
              />
            </div>
          </div>

          <div>
            <q-item-label class="q-mb-sm">Theme Color</q-item-label>
            <div class="row q-col-gutter-sm">
              <div v-for="color in colorOptions" :key="color" class="col-auto">
                <q-btn
                  :color="color"
                  round
                  size="md"
                  :icon="formData.color === color ? 'check' : undefined"
                  @click="formData.color = color"
                />
              </div>
            </div>
          </div>

          <q-toggle v-model="formData.isUnlocked" label="Unlocked" left-label />

          <div class="row q-gutter-sm justify-end">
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
import type { Language } from 'src/stores/languages';

interface Props {
  modelValue: boolean;
  language?: Language | null;
}

const props = defineProps<Props>();

const emit = defineEmits<{
  'update:modelValue': [value: boolean];
  save: [data: Partial<Language>];
}>();

const dialogVisible = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value),
});

const isEditMode = computed(() => !!props.language);

const loading = ref(false);

const colorOptions = [
  'red-6',
  'pink-6',
  'purple-6',
  'deep-purple-6',
  'indigo-6',
  'blue-6',
  'light-blue-6',
  'cyan-6',
  'teal-6',
  'green-6',
  'light-green-6',
  'lime-6',
  'yellow-6',
  'amber-6',
  'orange-6',
  'deep-orange-6',
  'brown-6',
  'grey-6',
];

const defaultFormData = () => ({
  name: '',
  code: '',
  flag: '',
  color: 'blue-6',
  isUnlocked: false,
  displayOrder: 1,
});

const formData = ref(defaultFormData());

watch(
  () => props.language,
  (newLanguage) => {
    if (newLanguage) {
      formData.value = {
        name: newLanguage.name,
        code: newLanguage.code,
        flag: newLanguage.flag,
        color: newLanguage.color,
        isUnlocked: newLanguage.isUnlocked,
        displayOrder: newLanguage.displayOrder,
      };
    } else {
      formData.value = defaultFormData();
    }
  },
  { immediate: true },
);

const onSubmit = async () => {
  loading.value = true;

  try {
    await new Promise((resolve) => setTimeout(resolve, 500)); // Simulate API delay
    emit('save', formData.value);
    dialogVisible.value = false;
  } finally {
    loading.value = false;
  }
};

const onReset = () => {
  formData.value = defaultFormData();
};
</script>
