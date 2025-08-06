<template>
  <q-page class="dashboard-page q-pa-lg">
    <div class="row q-mb-lg">
      <div class="col">
        <h4 class="q-mt-none q-mb-sm">Welcome back, {{ user?.username || 'Admin' }}!</h4>
        <p class="text-grey-7">
          Here's what's happening with your language learning platform today.
        </p>
      </div>
    </div>

    <!-- Stats Cards -->
    <div class="row q-col-gutter-md q-mb-lg">
      <div class="col-12 col-sm-6 col-md-3">
        <StatsCard
          :value="stats.totalUsers"
          label="Total Users"
          icon="people"
          color="primary"
          :trend="12"
        />
      </div>
      <div class="col-12 col-sm-6 col-md-3">
        <StatsCard
          :value="stats.totalLanguages"
          label="Languages"
          icon="language"
          color="secondary"
        />
      </div>
      <div class="col-12 col-sm-6 col-md-3">
        <StatsCard
          :value="stats.totalLevels"
          label="Total Levels"
          icon="layers"
          color="accent"
          :trend="-5"
        />
      </div>
      <div class="col-12 col-sm-6 col-md-3">
        <StatsCard
          :value="stats.completionRate"
          label="Avg Completion"
          icon="trending_up"
          color="positive"
          format="percent"
          :trend="8"
        />
      </div>
    </div>

    <!-- Activity and Actions -->
    <div class="row q-col-gutter-md">
      <div class="col-12 col-md-8">
        <RecentActivity />
      </div>
      <div class="col-12 col-md-4">
        <QuickActions />
      </div>
    </div>

    <!-- Additional Stats -->
    <div class="row q-col-gutter-md q-mt-lg">
      <div class="col-12 col-md-6">
        <q-card>
          <q-card-section>
            <div class="text-h6">Language Distribution</div>
          </q-card-section>
          <q-separator />
          <q-card-section>
            <div class="row q-col-gutter-sm">
              <div v-for="lang in languageStats" :key="lang.id" class="col-12">
                <div class="row items-center q-mb-sm">
                  <div class="col-auto">
                    <span class="text-h5">{{ lang.flag }}</span>
                  </div>
                  <div class="col q-px-md">
                    <div class="text-weight-medium">{{ lang.name }}</div>
                    <q-linear-progress
                      :value="lang.users / maxUsers"
                      :color="lang.color"
                      size="8px"
                      rounded
                    />
                  </div>
                  <div class="col-auto text-right">
                    <div class="text-caption text-grey-7">{{ lang.users }} users</div>
                  </div>
                </div>
              </div>
            </div>
          </q-card-section>
        </q-card>
      </div>

      <div class="col-12 col-md-6">
        <q-card>
          <q-card-section>
            <div class="text-h6">Platform Statistics</div>
          </q-card-section>
          <q-separator />
          <q-card-section>
            <q-list>
              <q-item>
                <q-item-section>
                  <q-item-label>Total Games Played</q-item-label>
                </q-item-section>
                <q-item-section side>
                  <q-item-label class="text-h6 text-primary">{{
                    stats.totalGamesPlayed.toLocaleString()
                  }}</q-item-label>
                </q-item-section>
              </q-item>
              <q-separator spaced />
              <q-item>
                <q-item-section>
                  <q-item-label>Words Completed</q-item-label>
                </q-item-section>
                <q-item-section side>
                  <q-item-label class="text-h6 text-secondary">{{
                    stats.totalWordsCompleted.toLocaleString()
                  }}</q-item-label>
                </q-item-section>
              </q-item>
              <q-separator spaced />
              <q-item>
                <q-item-section>
                  <q-item-label>Active Users (7 days)</q-item-label>
                </q-item-section>
                <q-item-section side>
                  <q-item-label class="text-h6 text-positive">{{ stats.activeUsers }}</q-item-label>
                </q-item-section>
              </q-item>
              <q-separator spaced />
              <q-item>
                <q-item-section>
                  <q-item-label>Average Accuracy</q-item-label>
                </q-item-section>
                <q-item-section side>
                  <q-item-label class="text-h6 text-accent"
                    >{{ stats.averageAccuracy }}%</q-item-label
                  >
                </q-item-section>
              </q-item>
            </q-list>
          </q-card-section>
        </q-card>
      </div>
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useAuthStore } from 'src/stores/auth';
import { useLanguageStore } from 'src/stores/languages';
import { useUserStore } from 'src/stores/users';
import StatsCard from 'src/components/dashboard/StatsCard.vue';
import RecentActivity from 'src/components/dashboard/RecentActivity.vue';
import QuickActions from 'src/components/dashboard/QuickActions.vue';

const authStore = useAuthStore();
const languageStore = useLanguageStore();
const userStore = useUserStore();

const user = computed(() => authStore.currentUser);

const stats = ref({
  totalUsers: 125,
  totalLanguages: 12,
  totalLevels: 450,
  completionRate: 85,
  totalGamesPlayed: 15420,
  totalWordsCompleted: 126789,
  activeUsers: 89,
  averageAccuracy: 87.5,
});

const languageStats = ref([
  { id: 'lang-001', name: 'English', flag: '🇬🇧', color: 'red-6', users: 89 },
  { id: 'lang-002', name: 'Spanish', flag: '🇪🇸', color: 'orange-6', users: 67 },
  { id: 'lang-003', name: 'French', flag: '🇫🇷', color: 'blue-6', users: 45 },
  { id: 'lang-004', name: 'German', flag: '🇩🇪', color: 'yellow-8', users: 34 },
  { id: 'lang-005', name: 'Italian', flag: '🇮🇹', color: 'green-6', users: 28 },
]);

const maxUsers = computed(() => Math.max(...languageStats.value.map((l) => l.users)));

onMounted(async () => {
  // Load data from stores
  await Promise.all([languageStore.fetchLanguages(), userStore.fetchUsers()]);

  // Update stats with real data
  if (languageStore.languages.length > 0) {
    stats.value.totalLanguages = languageStore.languages.length;
  }

  if (userStore.users.length > 0) {
    stats.value.totalUsers = userStore.totalUsers;
    stats.value.activeUsers = userStore.activeUsers;

    // Calculate total games and words from user data
    stats.value.totalGamesPlayed = userStore.users.reduce(
      (sum, user) => sum + user.stats.totalGamesPlayed,
      0,
    );
    stats.value.totalWordsCompleted = userStore.users.reduce(
      (sum, user) => sum + user.stats.totalWordsCompleted,
      0,
    );
    stats.value.averageAccuracy = Math.round(userStore.userStats.averageAccuracy * 10) / 10;
  }
});
</script>

<style lang="scss" scoped>
.dashboard-page {
  max-width: 1400px;
  margin: 0 auto;
}
</style>
