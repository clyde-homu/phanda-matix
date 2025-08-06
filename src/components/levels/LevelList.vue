<template>
  <div class="level-list">
    <div v-if="loading" class="text-center q-pa-lg">
      <LoadingSpinner label="Loading levels..." />
    </div>

    <div v-else-if="levels.length === 0" class="text-center q-pa-lg">
      <q-icon name="layers" size="4rem" color="grey-5" />
      <div class="text-h6 text-grey-7 q-mt-md">No levels found</div>
      <div class="text-body2 text-grey-6">Create your first level to get started</div>
    </div>

    <div v-else class="row q-col-gutter-md">
      <transition-group
        appear
        enter-active-class="animated fadeIn"
        leave-active-class="animated fadeOut"
      >
        <div v-for="level in levels" :key="level.id" class="col-12">
          <LevelCard
            :level="level"
            @edit="$emit('edit', level)"
            @manage-words="$emit('manage-words', level)"
            @duplicate="$emit('duplicate', level)"
            @delete="$emit('delete', level)"
          />
        </div>
      </transition-group>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Level } from 'src/stores/levels';
import LevelCard from './LevelCard.vue';
import LoadingSpinner from 'src/components/common/LoadingSpinner.vue';

interface Props {
  levels: Level[];
  loading?: boolean;
}

defineProps<Props>();

defineEmits<{
  edit: [level: Level];
  'manage-words': [level: Level];
  duplicate: [level: Level];
  delete: [level: Level];
  reorder: [levelIds: string[]];
}>();
</script>

<style lang="scss" scoped>
.level-list {
  min-height: 400px;
}
</style>
