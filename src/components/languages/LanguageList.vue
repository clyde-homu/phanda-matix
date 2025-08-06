<template>
  <div class="language-list">
    <div v-if="loading" class="text-center q-pa-lg">
      <LoadingSpinner label="Loading languages..." />
    </div>

    <div v-else-if="languages.length === 0" class="text-center q-pa-lg">
      <q-icon name="language" size="4rem" color="grey-5" />
      <div class="text-h6 text-grey-7 q-mt-md">No languages found</div>
      <div class="text-body2 text-grey-6">Add your first language to get started</div>
    </div>

    <div v-else class="row q-col-gutter-md">
      <transition-group
        appear
        enter-active-class="animated fadeIn"
        leave-active-class="animated fadeOut"
      >
        <div v-for="language in languages" :key="language.id" class="col-12">
          <LanguageCard
            :language="language"
            @edit="$emit('edit', language)"
            @toggle-lock="$emit('toggle-lock', language)"
            @view-levels="$emit('view-levels', language)"
            @delete="$emit('delete', language)"
          />
        </div>
      </transition-group>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Language } from 'src/stores/languages';
import LanguageCard from './LanguageCard.vue';
import LoadingSpinner from 'src/components/common/LoadingSpinner.vue';

interface Props {
  languages: Language[];
  loading?: boolean;
}

defineProps<Props>();

defineEmits<{
  edit: [language: Language];
  'toggle-lock': [language: Language];
  'view-levels': [language: Language];
  delete: [language: Language];
}>();
</script>

<style lang="scss" scoped>
.language-list {
  min-height: 400px;
}
</style>
