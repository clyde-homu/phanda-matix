<template>
  <q-card class="recent-activity">
    <q-card-section>
      <div class="text-h6">Recent Activity</div>
    </q-card-section>

    <q-separator />

    <q-card-section class="q-pa-none">
      <q-list v-if="activities.length > 0" separator>
        <q-item v-for="activity in activities" :key="activity.id" class="q-py-md">
          <q-item-section avatar>
            <q-avatar :color="getActivityColor(activity.type)" text-color="white" size="40px">
              <q-icon :name="getActivityIcon(activity.type)" />
            </q-avatar>
          </q-item-section>

          <q-item-section>
            <q-item-label>{{ activity.message }}</q-item-label>
            <q-item-label caption>
              <q-icon name="access_time" size="xs" />
              {{ formatTimeAgo(activity.timestamp) }}
            </q-item-label>
          </q-item-section>
        </q-item>
      </q-list>

      <div v-else class="text-center q-pa-lg text-grey-6">No recent activities</div>
    </q-card-section>

    <q-separator />

    <q-card-actions>
      <q-btn flat color="primary" label="View All Activities" icon-right="arrow_forward" />
    </q-card-actions>
  </q-card>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';

interface Activity {
  id: string;
  type: 'user' | 'language' | 'level' | 'word' | 'system';
  message: string;
  timestamp: string;
}

const activities = ref<Activity[]>([]);

// Simulated activities for demonstration
const SIMULATED_ACTIVITIES: Activity[] = [
  {
    id: 'act-001',
    type: 'user',
    message: 'User John completed Spanish Level 5',
    timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(), // 30 minutes ago
  },
  {
    id: 'act-002',
    type: 'word',
    message: 'New words added to French Level 3',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(), // 2 hours ago
  },
  {
    id: 'act-003',
    type: 'level',
    message: 'Italian Level 10 was created',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(), // 5 hours ago
  },
  {
    id: 'act-004',
    type: 'language',
    message: 'German language was unlocked',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(), // 1 day ago
  },
  {
    id: 'act-005',
    type: 'system',
    message: 'System backup completed successfully',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(), // 2 days ago
  },
];

function getActivityIcon(type: Activity['type']): string {
  const icons: Record<Activity['type'], string> = {
    user: 'person',
    language: 'language',
    level: 'layers',
    word: 'text_fields',
    system: 'settings',
  };
  return icons[type] || 'info';
}

function getActivityColor(type: Activity['type']): string {
  const colors: Record<Activity['type'], string> = {
    user: 'primary',
    language: 'secondary',
    level: 'accent',
    word: 'positive',
    system: 'info',
  };
  return colors[type] || 'grey';
}

function formatTimeAgo(timestamp: string): string {
  const diff = Date.now() - new Date(timestamp).getTime();
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (days > 0) {
    return days === 1 ? '1 day ago' : `${days} days ago`;
  } else if (hours > 0) {
    return hours === 1 ? '1 hour ago' : `${hours} hours ago`;
  } else if (minutes > 0) {
    return minutes === 1 ? '1 minute ago' : `${minutes} minutes ago`;
  } else {
    return 'Just now';
  }
}

onMounted(() => {
  // Load activities (simulated)
  activities.value = SIMULATED_ACTIVITIES;
});
</script>

<style lang="scss" scoped>
.recent-activity {
  height: 100%;
  display: flex;
  flex-direction: column;

  .q-card-section:last-child {
    flex: 1;
    overflow-y: auto;
  }
}
</style>
