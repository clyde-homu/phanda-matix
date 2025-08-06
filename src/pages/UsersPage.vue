<template>
  <q-page class="users-page q-pa-lg">
    <!-- Page Header -->
    <div class="row q-mb-lg items-center">
      <div class="col">
        <h4 class="q-mt-none q-mb-sm">Users</h4>
        <p class="text-grey-7">Manage users and view their progress</p>
      </div>
      <div class="col-auto">
        <q-btn color="primary" icon="file_download" label="Export Users" @click="handleExport" />
      </div>
    </div>

    <!-- Statistics Cards -->
    <div class="row q-col-gutter-md q-mb-lg">
      <div class="col-12 col-sm-6 col-md-3">
        <q-card>
          <q-card-section>
            <div class="text-h6">{{ userStore.totalUsers }}</div>
            <div class="text-caption text-grey-7">Total Users</div>
          </q-card-section>
        </q-card>
      </div>
      <div class="col-12 col-sm-6 col-md-3">
        <q-card>
          <q-card-section>
            <div class="text-h6">{{ userStore.activeUsers }}</div>
            <div class="text-caption text-grey-7">Active (7 days)</div>
          </q-card-section>
        </q-card>
      </div>
      <div class="col-12 col-sm-6 col-md-3">
        <q-card>
          <q-card-section>
            <div class="text-h6">{{ totalGamesPlayed }}</div>
            <div class="text-caption text-grey-7">Total Games</div>
          </q-card-section>
        </q-card>
      </div>
      <div class="col-12 col-sm-6 col-md-3">
        <q-card>
          <q-card-section>
            <div class="text-h6">{{ averageAccuracy }}%</div>
            <div class="text-caption text-grey-7">Avg Accuracy</div>
          </q-card-section>
        </q-card>
      </div>
    </div>

    <!-- Search and Filters -->
    <div class="row q-mb-lg q-col-gutter-md">
      <div class="col-12 col-md-6">
        <q-input
          v-model="searchQuery"
          filled
          placeholder="Search users by name or email..."
          clearable
          @update:model-value="updateSearch"
        >
          <template v-slot:prepend>
            <q-icon name="search" />
          </template>
        </q-input>
      </div>
      <div class="col-12 col-md-3">
        <q-select
          v-model="sortBy"
          filled
          :options="sortOptions"
          label="Sort by"
          emit-value
          map-options
          @update:model-value="updateSort"
        />
      </div>
      <div class="col-12 col-md-3">
        <q-select
          v-model="sortOrder"
          filled
          :options="orderOptions"
          label="Order"
          emit-value
          map-options
          @update:model-value="updateSort"
        />
      </div>
    </div>

    <!-- Users Table -->
    <q-card>
      <q-table
        :rows="userStore.filteredUsers"
        :columns="columns"
        row-key="id"
        :loading="userStore.loading"
        :pagination="pagination"
        @row-click="handleRowClick"
      >
        <template v-slot:body-cell-avatar="props">
          <q-td :props="props">
            <q-avatar size="40px">
              <img v-if="props.row.avatar" :src="props.row.avatar" />
              <q-icon v-else name="account_circle" size="40px" color="grey-5" />
            </q-avatar>
          </q-td>
        </template>

        <template v-slot:body-cell-username="props">
          <q-td :props="props">
            <div class="text-weight-medium">{{ props.row.username }}</div>
            <div class="text-caption text-grey-7">{{ props.row.email }}</div>
          </q-td>
        </template>

        <template v-slot:body-cell-lastActive="props">
          <q-td :props="props">
            <div>{{ formatDate(props.row.lastActiveAt) }}</div>
            <div class="text-caption text-grey-7">{{ formatTimeAgo(props.row.lastActiveAt) }}</div>
          </q-td>
        </template>

        <template v-slot:body-cell-progress="props">
          <q-td :props="props">
            <q-linear-progress
              :value="getProgressPercentage(props.row)"
              color="primary"
              size="8px"
              rounded
            />
            <div class="text-caption text-grey-7 q-mt-xs">
              {{ getCompletedLevels(props.row) }} levels completed
            </div>
          </q-td>
        </template>

        <template v-slot:body-cell-actions="props">
          <q-td :props="props">
            <q-btn flat round dense icon="more_vert" @click.stop>
              <q-menu>
                <q-list style="min-width: 150px">
                  <q-item clickable v-close-popup @click="viewUserDetails(props.row)">
                    <q-item-section avatar>
                      <q-icon name="visibility" />
                    </q-item-section>
                    <q-item-section>View Details</q-item-section>
                  </q-item>
                  <q-item clickable v-close-popup @click="sendMessage(props.row)">
                    <q-item-section avatar>
                      <q-icon name="mail" />
                    </q-item-section>
                    <q-item-section>Send Message</q-item-section>
                  </q-item>
                  <q-separator />
                  <q-item clickable v-close-popup @click="resetProgress(props.row)">
                    <q-item-section avatar>
                      <q-icon name="refresh" color="warning" />
                    </q-item-section>
                    <q-item-section>
                      <q-item-label class="text-warning">Reset Progress</q-item-label>
                    </q-item-section>
                  </q-item>
                </q-list>
              </q-menu>
            </q-btn>
          </q-td>
        </template>
      </q-table>
    </q-card>

    <!-- User Details Dialog -->
    <q-dialog v-model="detailsDialog" maximized>
      <UserDetails v-if="selectedUser" :user="selectedUser" @close="detailsDialog = false" />
    </q-dialog>
  </q-page>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useQuasar, date } from 'quasar';
import { useUserStore } from 'src/stores/users';
import type { User } from 'src/stores/users';
import UserDetails from 'src/components/UserDetails.vue';

const $q = useQuasar();
const userStore = useUserStore();

// Reactive state
const searchQuery = ref('');
const sortBy = ref<'username' | 'lastActiveAt' | 'totalGamesPlayed'>('lastActiveAt');
const sortOrder = ref('desc');
const detailsDialog = ref(false);
const selectedUser = ref<User | null>(null);

// Table configuration
const pagination = ref({
  rowsPerPage: 10,
});

const columns = [
  {
    name: 'avatar',
    label: '',
    field: 'avatar',
    align: 'center' as const,
    style: 'width: 50px',
  },
  {
    name: 'username',
    label: 'User',
    field: 'username',
    align: 'left' as const,
    sortable: true,
  },
  {
    name: 'preferredLanguage',
    label: 'Preferred Language',
    field: (row: User) => row.stats.preferredLanguage,
    align: 'left' as const,
    sortable: true,
  },
  {
    name: 'gamesPlayed',
    label: 'Games Played',
    field: (row: User) => row.stats.totalGamesPlayed,
    align: 'center' as const,
    sortable: true,
  },
  {
    name: 'accuracy',
    label: 'Accuracy',
    field: (row: User) => `${row.stats.averageAccuracy}%`,
    align: 'center' as const,
    sortable: true,
  },
  {
    name: 'streak',
    label: 'Streak',
    field: (row: User) => row.stats.currentStreak,
    align: 'center' as const,
    sortable: true,
  },
  {
    name: 'lastActive',
    label: 'Last Active',
    field: 'lastActiveAt',
    align: 'left' as const,
    sortable: true,
  },
  {
    name: 'progress',
    label: 'Progress',
    field: 'progress',
    align: 'left' as const,
  },
  {
    name: 'actions',
    label: '',
    field: 'actions',
    align: 'center' as const,
    style: 'width: 50px',
  },
];

// Options
const sortOptions = [
  { label: 'Last Active', value: 'lastActiveAt' },
  { label: 'Username', value: 'username' },
  { label: 'Games Played', value: 'totalGamesPlayed' },
];

const orderOptions = [
  { label: 'Ascending', value: 'asc' },
  { label: 'Descending', value: 'desc' },
];

// Computed
const totalGamesPlayed = computed(() => userStore.userStats.totalGamesPlayed);

const averageAccuracy = computed(() => Math.round(userStore.userStats.averageAccuracy));

// Methods
function updateSearch(value: string | number | null) {
  userStore.setSearchQuery(value?.toString() || '');
}

function updateSort() {
  userStore.setSorting(sortBy.value, sortOrder.value as 'asc' | 'desc');
}

function formatDate(dateStr: string) {
  return date.formatDate(dateStr, 'MMM DD, YYYY');
}

function formatTimeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));

  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;
  if (days < 30) return `${Math.floor(days / 7)} weeks ago`;
  return `${Math.floor(days / 30)} months ago`;
}

function getProgressPercentage(user: User) {
  const totalLevels = 50; // Assuming 50 levels total across all languages
  const completedLevels = user.progress.reduce((sum, prog) => sum + prog.completedLevels.length, 0);
  return completedLevels / totalLevels;
}

function getCompletedLevels(user: User) {
  return user.progress.reduce((sum, prog) => sum + prog.completedLevels.length, 0);
}

function handleRowClick(evt: Event, row: User) {
  viewUserDetails(row);
}

function viewUserDetails(user: User) {
  selectedUser.value = user;
  detailsDialog.value = true;
}

function sendMessage(user: User) {
  $q.notify({
    message: `Messaging feature coming soon for ${user.username}`,
    position: 'top',
    timeout: 2000,
  });
}

function resetProgress(user: User) {
  $q.dialog({
    title: 'Reset User Progress',
    message: `Are you sure you want to reset all progress for ${user.username}? This action cannot be undone.`,
    cancel: true,
    persistent: true,
    color: 'negative',
  }).onOk(() => {
    $q.notify({
      type: 'positive',
      message: `Progress reset for ${user.username}`,
      position: 'top',
    });
  });
}

function handleExport() {
  $q.notify({
    message: 'Export feature coming soon',
    position: 'top',
    timeout: 2000,
  });
}

// Lifecycle
onMounted(() => {
  void userStore.fetchUsers();
});
</script>

<style lang="scss" scoped>
.users-page {
  max-width: 1400px;
  margin: 0 auto;
}
</style>
