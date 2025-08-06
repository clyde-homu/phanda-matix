<template>
  <q-card class="language-card" :class="{ 'language-card--locked': !language.isUnlocked }">
    <q-card-section>
      <div class="row items-center">
        <div class="col-auto">
          <div class="language-flag">{{ language.flag }}</div>
        </div>

        <div class="col q-px-md">
          <div class="text-h6">{{ language.name }}</div>
          <div class="text-caption text-grey-7">{{ language.levelsCount || 0 }} Levels</div>
        </div>

        <div class="col-auto">
          <q-chip
            :color="language.isUnlocked ? 'positive' : 'negative'"
            text-color="white"
            :icon="language.isUnlocked ? 'lock_open' : 'lock'"
          >
            {{ language.isUnlocked ? 'Unlocked' : 'Locked' }}
          </q-chip>
        </div>

        <div class="col-auto">
          <q-btn flat round dense icon="more_vert">
            <q-menu>
              <q-list style="min-width: 150px">
                <q-item clickable v-close-popup @click="$emit('edit', language)">
                  <q-item-section avatar>
                    <q-icon name="edit" />
                  </q-item-section>
                  <q-item-section>Edit</q-item-section>
                </q-item>

                <q-item clickable v-close-popup @click="$emit('toggle-lock', language)">
                  <q-item-section avatar>
                    <q-icon :name="language.isUnlocked ? 'lock' : 'lock_open'" />
                  </q-item-section>
                  <q-item-section>
                    {{ language.isUnlocked ? 'Lock' : 'Unlock' }}
                  </q-item-section>
                </q-item>

                <q-item clickable v-close-popup @click="$emit('view-levels', language)">
                  <q-item-section avatar>
                    <q-icon name="layers" />
                  </q-item-section>
                  <q-item-section>View Levels</q-item-section>
                </q-item>

                <q-separator />

                <q-item clickable v-close-popup @click="$emit('delete', language)">
                  <q-item-section avatar>
                    <q-icon name="delete" color="negative" />
                  </q-item-section>
                  <q-item-section>
                    <q-item-label class="text-negative">Delete</q-item-label>
                  </q-item-section>
                </q-item>
              </q-list>
            </q-menu>
          </q-btn>
        </div>
      </div>

      <div class="row q-mt-md">
        <div class="col-12">
          <div class="row items-center">
            <div class="col-auto">
              <q-icon name="palette" size="sm" color="grey-7" />
            </div>
            <div class="col q-px-sm">
              <div class="color-preview" :style="{ backgroundColor: language.color }" />
            </div>
            <div class="col-auto text-caption text-grey-7">
              Display Order: {{ language.displayOrder }}
            </div>
          </div>
        </div>
      </div>
    </q-card-section>
  </q-card>
</template>

<script setup lang="ts">
import type { Language } from 'src/stores/languages';

interface Props {
  language: Language;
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
.language-card {
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  }

  &--locked {
    opacity: 0.8;

    .language-flag {
      filter: grayscale(50%);
    }
  }
}

.language-flag {
  font-size: 3rem;
  line-height: 1;
}

.color-preview {
  height: 20px;
  border-radius: 10px;
  border: 1px solid rgba(0, 0, 0, 0.1);
}
</style>
