<template>
  <q-card class="user-details-card">
    <q-card-section class="row items-center">
      <div class="text-h6">User Details</div>
      <q-space />
      <q-btn icon="close" flat round dense @click="$emit('close')" />
    </q-card-section>

    <q-separator />

    <q-card-section>
      <div class="row q-col-gutter-lg">
        <div class="col-12 col-md-4 text-center">
          <q-avatar size="100px" class="q-mb-md">
            <img v-if="user.avatar" :src="user.avatar" />
            <q-icon v-else name="account_circle" size="100px" color="grey-5" />
          </q-avatar>
          <div class="text-h5">{{ user.username }}</div>
          <div class="text-grey-7">{{ user.email }}</div>
          <div class="text-caption text-grey-6 q-mt-sm">
            Member since {{ formatDate(user.createdAt) }}
          </div>
        </div>

        <div class="col-12 col-md-8">
          <div class="text-h6 q-mb-md">Statistics</div>
          <div class="row q-col-gutter-md">
            <div class="col-6">
              <q-item>
                <q-item-section>
                  <q-item-label caption>Total Games</q-item-label>
                  <q-item-label class="text-h6">{{ user.stats.totalGamesPlayed }}</q-item-label>
                </q-item-section>
              </q-item>
            </div>
            <div class="col-6">
              <q-item>
                <q-item-section>
                  <q-item-label caption>Words Completed</q-item-label>
                  <q-item-label class="text-h6">{{ user.stats.totalWordsCompleted }}</q-item-label>
                </q-item-section>
              </q-item>
            </div>
            <div class="col-6">
              <q-item>
                <q-item-section>
                  <q-item-label caption>Average Accuracy</q-item-label>
                  <q-item-label class="text-h6">{{ user.stats.averageAccuracy }}%</q-item-label>
                </q-item-section>
              </q-item>
            </div>
            <div class="col-6">
              <q-item>
                <q-item-section>
                  <q-item-label caption>Current Streak</q-item-label>
                  <q-item-label class="text-h6">{{ user.stats.currentStreak }} days</q-item-label>
                </q-item-section>
              </q-item>
            </div>
          </div>

          <div class="text-h6 q-mt-lg q-mb-md">Progress</div>
          <q-list>
            <q-item v-for="progress in user.progress" :key="progress.languageId">
              <q-item-section>
                <q-item-label>{{ getLanguageName(progress.languageId) }}</q-item-label>
                <q-item-label caption>
                  {{ progress.completedLevels.length }} levels completed
                </q-item-label>
                <q-linear-progress
                  :value="progress.completedLevels.length / 50"
                  color="primary"
                  size="8px"
                  rounded
                  class="q-mt-xs"
                />
              </q-item-section>
            </q-item>
          </q-list>
        </div>
      </div>
    </q-card-section>
  </q-card>
</template>

<script setup lang="ts">
import { date } from 'quasar';
import type { User } from 'src/stores/users';

interface Props {
  user: User;
}

defineProps<Props>();
defineEmits<{
  close: [];
}>();

function formatDate(dateStr: string) {
  return date.formatDate(dateStr, 'MMMM DD, YYYY');
}

function getLanguageName(languageId: string) {
  // This would normally come from the language store
  const languageMap: Record<string, string> = {
    'lang-001': 'English',
    'lang-002': 'Spanish',
    'lang-003': 'French',
    'lang-004': 'German',
    'lang-005': 'Italian',
  };
  return languageMap[languageId] || 'Unknown';
}
</script>

<style lang="scss" scoped>
.user-details-card {
  width: 100%;
  height: 100%;
}
</style>
