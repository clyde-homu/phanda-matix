<template>
  <q-page class="analytics-page q-pa-lg">
    <!-- Page Header -->
    <div class="row q-mb-lg items-center">
      <div class="col">
        <h4 class="q-mt-none q-mb-sm">Analytics</h4>
        <p class="text-grey-7">Game statistics and platform insights</p>
      </div>
      <div class="col-auto">
        <q-btn-dropdown color="primary" icon="file_download" label="Export Report">
          <q-list>
            <q-item clickable v-close-popup @click="exportReport('pdf')">
              <q-item-section avatar>
                <q-icon name="picture_as_pdf" />
              </q-item-section>
              <q-item-section>Export as PDF</q-item-section>
            </q-item>
            <q-item clickable v-close-popup @click="exportReport('csv')">
              <q-item-section avatar>
                <q-icon name="table_chart" />
              </q-item-section>
              <q-item-section>Export as CSV</q-item-section>
            </q-item>
          </q-list>
        </q-btn-dropdown>
      </div>
    </div>

    <!-- Date Range Selector -->
    <div class="row q-mb-lg">
      <div class="col-12 col-md-4">
        <q-select
          v-model="dateRange"
          filled
          :options="dateRangeOptions"
          label="Time Period"
          emit-value
          map-options
        />
      </div>
    </div>

    <!-- Key Metrics -->
    <div class="row q-col-gutter-md q-mb-lg">
      <div class="col-12 col-sm-6 col-md-3">
        <StatsCard
          :value="metrics.totalUsers"
          label="Total Users"
          icon="people"
          color="primary"
          :trend="12"
        />
      </div>
      <div class="col-12 col-sm-6 col-md-3">
        <StatsCard
          :value="metrics.activeUsers"
          label="Active Users"
          icon="trending_up"
          color="positive"
          :trend="8"
        />
      </div>
      <div class="col-12 col-sm-6 col-md-3">
        <StatsCard
          :value="metrics.gamesPerDay"
          label="Games/Day"
          icon="sports_esports"
          color="secondary"
          :trend="-3"
        />
      </div>
      <div class="col-12 col-sm-6 col-md-3">
        <StatsCard
          :value="metrics.averageSessionTime"
          label="Avg Session"
          icon="timer"
          color="accent"
        />
      </div>
    </div>

    <!-- Charts Row 1 -->
    <div class="row q-col-gutter-md q-mb-lg">
      <div class="col-12 col-md-8">
        <q-card>
          <q-card-section>
            <div class="text-h6">User Activity Trend</div>
          </q-card-section>
          <q-separator />
          <q-card-section>
            <div class="chart-placeholder" style="height: 300px">
              <div class="text-center text-grey-6 q-pt-xl">
                <q-icon name="show_chart" size="4rem" />
                <div class="q-mt-md">Activity chart would go here</div>
              </div>
            </div>
          </q-card-section>
        </q-card>
      </div>

      <div class="col-12 col-md-4">
        <q-card>
          <q-card-section>
            <div class="text-h6">Language Distribution</div>
          </q-card-section>
          <q-separator />
          <q-card-section>
            <div class="chart-placeholder" style="height: 300px">
              <div class="text-center text-grey-6 q-pt-xl">
                <q-icon name="pie_chart" size="4rem" />
                <div class="q-mt-md">Pie chart would go here</div>
              </div>
            </div>
          </q-card-section>
        </q-card>
      </div>
    </div>

    <!-- Charts Row 2 -->
    <div class="row q-col-gutter-md q-mb-lg">
      <div class="col-12 col-md-6">
        <q-card>
          <q-card-section>
            <div class="text-h6">Top Performing Levels</div>
          </q-card-section>
          <q-separator />
          <q-card-section>
            <q-list>
              <q-item v-for="level in topLevels" :key="level.id">
                <q-item-section avatar>
                  <q-avatar color="primary" text-color="white">
                    {{ level.rank }}
                  </q-avatar>
                </q-item-section>
                <q-item-section>
                  <q-item-label>{{ level.name }}</q-item-label>
                  <q-item-label caption>{{ level.language }}</q-item-label>
                </q-item-section>
                <q-item-section side>
                  <q-item-label>{{ level.completions }}</q-item-label>
                  <q-item-label caption>completions</q-item-label>
                </q-item-section>
              </q-item>
            </q-list>
          </q-card-section>
        </q-card>
      </div>

      <div class="col-12 col-md-6">
        <q-card>
          <q-card-section>
            <div class="text-h6">User Engagement</div>
          </q-card-section>
          <q-separator />
          <q-card-section>
            <q-list>
              <q-item>
                <q-item-section>
                  <q-item-label>Daily Active Users</q-item-label>
                </q-item-section>
                <q-item-section side>
                  <q-item-label class="text-h6">{{ engagement.dau }}</q-item-label>
                </q-item-section>
              </q-item>
              <q-item>
                <q-item-section>
                  <q-item-label>Weekly Active Users</q-item-label>
                </q-item-section>
                <q-item-section side>
                  <q-item-label class="text-h6">{{ engagement.wau }}</q-item-label>
                </q-item-section>
              </q-item>
              <q-item>
                <q-item-section>
                  <q-item-label>Monthly Active Users</q-item-label>
                </q-item-section>
                <q-item-section side>
                  <q-item-label class="text-h6">{{ engagement.mau }}</q-item-label>
                </q-item-section>
              </q-item>
              <q-separator spaced />
              <q-item>
                <q-item-section>
                  <q-item-label>Retention Rate (7 days)</q-item-label>
                </q-item-section>
                <q-item-section side>
                  <q-item-label class="text-h6">{{ engagement.retention7d }}%</q-item-label>
                </q-item-section>
              </q-item>
              <q-item>
                <q-item-section>
                  <q-item-label>Avg Sessions per User</q-item-label>
                </q-item-section>
                <q-item-section side>
                  <q-item-label class="text-h6">{{ engagement.avgSessions }}</q-item-label>
                </q-item-section>
              </q-item>
            </q-list>
          </q-card-section>
        </q-card>
      </div>
    </div>

    <!-- Performance Metrics -->
    <div class="row q-col-gutter-md">
      <div class="col-12">
        <q-card>
          <q-card-section>
            <div class="text-h6">Performance Metrics</div>
          </q-card-section>
          <q-separator />
          <q-card-section>
            <div class="row q-col-gutter-lg">
              <div class="col-12 col-sm-6 col-md-3">
                <div class="text-center">
                  <q-circular-progress
                    :value="performance.accuracy"
                    size="120px"
                    :thickness="0.2"
                    color="positive"
                    track-color="grey-3"
                    show-value
                    class="q-mb-md"
                  >
                    {{ performance.accuracy }}%
                  </q-circular-progress>
                  <div class="text-subtitle1">Average Accuracy</div>
                </div>
              </div>
              <div class="col-12 col-sm-6 col-md-3">
                <div class="text-center">
                  <q-circular-progress
                    :value="performance.completionRate"
                    size="120px"
                    :thickness="0.2"
                    color="secondary"
                    track-color="grey-3"
                    show-value
                    class="q-mb-md"
                  >
                    {{ performance.completionRate }}%
                  </q-circular-progress>
                  <div class="text-subtitle1">Level Completion Rate</div>
                </div>
              </div>
              <div class="col-12 col-sm-6 col-md-3">
                <div class="text-center">
                  <div class="text-h2 text-primary q-mb-md">{{ performance.avgTimePerWord }}</div>
                  <div class="text-subtitle1">Avg Time per Word (sec)</div>
                </div>
              </div>
              <div class="col-12 col-sm-6 col-md-3">
                <div class="text-center">
                  <div class="text-h2 text-accent q-mb-md">{{ performance.wordsPerSession }}</div>
                  <div class="text-subtitle1">Words per Session</div>
                </div>
              </div>
            </div>
          </q-card-section>
        </q-card>
      </div>
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useQuasar } from 'quasar';
import StatsCard from 'src/components/dashboard/StatsCard.vue';

const $q = useQuasar();

// Date range
const dateRange = ref('7d');
const dateRangeOptions = [
  { label: 'Last 7 Days', value: '7d' },
  { label: 'Last 30 Days', value: '30d' },
  { label: 'Last 3 Months', value: '3m' },
  { label: 'Last 6 Months', value: '6m' },
  { label: 'Last Year', value: '1y' },
];

// Simulated metrics
const metrics = ref({
  totalUsers: 1245,
  activeUsers: 892,
  gamesPerDay: 456,
  averageSessionTime: '12m 34s',
});

const topLevels = ref([
  { id: 1, rank: 1, name: 'Greetings', language: 'English', completions: 234 },
  { id: 2, rank: 2, name: 'Numbers', language: 'Spanish', completions: 198 },
  { id: 3, rank: 3, name: 'Colors', language: 'French', completions: 176 },
  { id: 4, rank: 4, name: 'Animals', language: 'English', completions: 165 },
  { id: 5, rank: 5, name: 'Food', language: 'Italian', completions: 143 },
]);

const engagement = ref({
  dau: 245,
  wau: 689,
  mau: 892,
  retention7d: 68,
  avgSessions: 3.4,
});

const performance = ref({
  accuracy: 87,
  completionRate: 72,
  avgTimePerWord: 2.3,
  wordsPerSession: 28,
});

// Methods
function exportReport(format: string) {
  $q.notify({
    message: `Export as ${format.toUpperCase()} feature coming soon`,
    position: 'top',
    timeout: 2000,
  });
}
</script>

<style lang="scss" scoped>
.analytics-page {
  max-width: 1400px;
  margin: 0 auto;
}

.chart-placeholder {
  background-color: rgba(0, 0, 0, 0.02);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
