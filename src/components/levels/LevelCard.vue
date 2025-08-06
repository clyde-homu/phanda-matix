<template>
  <q-card class="level-card">
    <q-card-section>
      <div class="row items-center">
        <div class="col-auto">
          <q-avatar size="48px" color="primary" text-color="white">
            {{ level.displayOrder }}
          </q-avatar>
        </div>

        <div class="col q-px-md">
          <div class="text-h6">{{ level.name }}</div>
          <div class="text-caption text-grey-7">
            <q-icon name="location_on" size="xs" />
            {{ level.landmark }}
          </div>
        </div>

        <div class="col-auto">
          <q-chip color="info" text-color="white" icon="text_fields">
            {{ level.targetWords.length }} words
          </q-chip>
        </div>

        <div class="col-auto" v-if="level.completionRate">
          <q-circular-progress
            :value="level.completionRate"
            size="40px"
            :thickness="0.2"
            color="positive"
            track-color="grey-3"
            show-value
            font-size="10px"
          />
        </div>

        <div class="col-auto">
          <q-btn flat round dense icon="more_vert">
            <q-menu>
              <q-list style="min-width: 150px">
                <q-item clickable v-close-popup @click="$emit('edit', level)">
                  <q-item-section avatar>
                    <q-icon name="edit" />
                  </q-item-section>
                  <q-item-section>Edit</q-item-section>
                </q-item>

                <q-item clickable v-close-popup @click="$emit('manage-words', level)">
                  <q-item-section avatar>
                    <q-icon name="text_fields" />
                  </q-item-section>
                  <q-item-section>Manage Words</q-item-section>
                </q-item>

                <q-item clickable v-close-popup @click="$emit('duplicate', level)">
                  <q-item-section avatar>
                    <q-icon name="content_copy" />
                  </q-item-section>
                  <q-item-section>Duplicate</q-item-section>
                </q-item>

                <q-separator />

                <q-item clickable v-close-popup @click="$emit('delete', level)">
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
          <div class="text-caption text-grey-7 q-mb-xs">Available Letters:</div>
          <div class="row q-gutter-xs">
            <q-chip
              v-for="letter in level.letters"
              :key="letter"
              color="grey-3"
              text-color="dark"
              size="sm"
              square
            >
              {{ letter }}
            </q-chip>
          </div>
        </div>
      </div>

      <div class="row q-mt-sm" v-if="level.targetWords.length > 0">
        <div class="col-12">
          <div class="text-caption text-grey-7 q-mb-xs">Target Words:</div>
          <div class="target-words">
            {{ level.targetWords.slice(0, 5).join(', ') }}
            <span v-if="level.targetWords.length > 5" class="text-grey-6">
              ... and {{ level.targetWords.length - 5 }} more
            </span>
          </div>
        </div>
      </div>
    </q-card-section>
  </q-card>
</template>

<script setup lang="ts">
import type { Level } from 'src/stores/levels';

interface Props {
  level: Level;
}

defineProps<Props>();

defineEmits<{
  edit: [level: Level];
  'manage-words': [level: Level];
  duplicate: [level: Level];
  delete: [level: Level];
}>();
</script>

<style lang="scss" scoped>
.level-card {
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  }
}

.target-words {
  font-size: 0.875rem;
  color: $grey-8;
}
</style>
