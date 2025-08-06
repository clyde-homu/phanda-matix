<template>
  <q-layout view="lHh Lpr lFf">
    <q-header elevated class="bg-primary text-white">
      <q-toolbar>
        <q-btn flat dense round icon="menu" aria-label="Menu" @click="toggleLeftDrawer" />

        <q-toolbar-title>
          <span class="text-weight-bold">PHANDA</span> Admin Portal
        </q-toolbar-title>

        <q-btn flat round dense icon="notifications">
          <q-badge color="red" floating>3</q-badge>
        </q-btn>

        <q-btn flat round dense icon="account_circle">
          <q-menu>
            <q-list style="min-width: 200px">
              <q-item>
                <q-item-section avatar>
                  <q-icon name="account_circle" />
                </q-item-section>
                <q-item-section>
                  <q-item-label>{{ user?.username || 'Admin User' }}</q-item-label>
                  <q-item-label caption>{{ user?.email || 'admin@phanda.com' }}</q-item-label>
                </q-item-section>
              </q-item>
              <q-separator />
              <q-item clickable v-close-popup @click="logout">
                <q-item-section avatar>
                  <q-icon name="logout" />
                </q-item-section>
                <q-item-section>Logout</q-item-section>
              </q-item>
            </q-list>
          </q-menu>
        </q-btn>
      </q-toolbar>
    </q-header>

    <q-drawer v-model="leftDrawerOpen" show-if-above bordered class="bg-grey-1">
      <q-list>
        <q-item-label header class="text-grey-8"> Navigation </q-item-label>

        <q-item
          v-for="item in navigationItems"
          :key="item.title"
          :to="item.route"
          clickable
          v-ripple
          exact
        >
          <q-item-section avatar>
            <q-icon :name="item.icon" />
          </q-item-section>
          <q-item-section>
            <q-item-label>{{ item.title }}</q-item-label>
            <q-item-label caption>{{ item.caption }}</q-item-label>
          </q-item-section>
        </q-item>

        <q-separator class="q-my-md" />

        <q-item-label header class="text-grey-8"> Quick Actions </q-item-label>

        <q-item
          v-for="action in quickActions"
          :key="action.title"
          clickable
          v-ripple
          @click="action.handler"
        >
          <q-item-section avatar>
            <q-icon :name="action.icon" :color="action.color" />
          </q-item-section>
          <q-item-section>
            <q-item-label>{{ action.title }}</q-item-label>
          </q-item-section>
        </q-item>
      </q-list>
    </q-drawer>

    <q-page-container>
      <router-view />
    </q-page-container>
  </q-layout>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useQuasar } from 'quasar';

const router = useRouter();
const $q = useQuasar();

const leftDrawerOpen = ref(false);
interface User {
  id: string;
  email: string;
  username: string;
  role: string;
}

const user = ref<User | null>(null);

const navigationItems = [
  {
    title: 'Dashboard',
    caption: 'Overview and statistics',
    icon: 'dashboard',
    route: '/',
  },
  {
    title: 'Languages',
    caption: 'Manage languages',
    icon: 'language',
    route: '/languages',
  },
  {
    title: 'Users',
    caption: 'User management',
    icon: 'people',
    route: '/users',
  },
  {
    title: 'Analytics',
    caption: 'Game statistics',
    icon: 'analytics',
    route: '/analytics',
  },
];

const quickActions = [
  {
    title: 'Add Language',
    icon: 'add_circle',
    color: 'primary',
    handler: () => {
      void router.push('/languages?action=new');
    },
  },
  {
    title: 'Export Data',
    icon: 'file_download',
    color: 'secondary',
    handler: () => {
      $q.notify({
        message: 'Export feature coming soon',
        position: 'top',
        timeout: 2000,
      });
    },
  },
];

function toggleLeftDrawer() {
  leftDrawerOpen.value = !leftDrawerOpen.value;
}

function logout() {
  $q.dialog({
    title: 'Confirm Logout',
    message: 'Are you sure you want to logout?',
    cancel: true,
    persistent: true,
  }).onOk(() => {
    // Clear localStorage
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    localStorage.removeItem('rememberMe');

    $q.notify({
      type: 'positive',
      message: 'Logged out successfully',
      position: 'top',
    });

    // Redirect to login
    void router.push('/login');
  });
}

onMounted(() => {
  // Load user info from localStorage
  const userStr = localStorage.getItem('user');
  if (userStr) {
    try {
      user.value = JSON.parse(userStr);
    } catch {
      console.error('Failed to parse user data');
    }
  }
});
</script>

<style lang="scss">
.q-drawer {
  .q-item.q-router-link--active {
    background-color: rgba($primary, 0.1);
    color: $primary;
  }
}
</style>
