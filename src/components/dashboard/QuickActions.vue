<template>
  <q-card class="quick-actions">
    <q-card-section>
      <div class="text-h6">Quick Actions</div>
    </q-card-section>

    <q-separator />

    <q-card-section>
      <div class="row q-col-gutter-md">
        <div v-for="action in quickActions" :key="action.id" class="col-12 col-sm-6">
          <q-btn
            :color="action.color"
            :icon="action.icon"
            :label="action.label"
            class="full-width"
            size="lg"
            unelevated
            @click="handleAction(action)"
          />
        </div>
      </div>

      <div class="q-mt-lg">
        <div class="text-subtitle2 text-grey-7 q-mb-sm">Other Actions</div>
        <q-list dense>
          <q-item
            v-for="action in otherActions"
            :key="action.id"
            clickable
            v-ripple
            @click="handleAction(action)"
          >
            <q-item-section avatar>
              <q-icon :name="action.icon" :color="action.color" />
            </q-item-section>
            <q-item-section>{{ action.label }}</q-item-section>
            <q-item-section side>
              <q-icon name="chevron_right" color="grey-5" />
            </q-item-section>
          </q-item>
        </q-list>
      </div>
    </q-card-section>
  </q-card>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router';
import { useQuasar } from 'quasar';

interface QuickAction {
  id: string;
  label: string;
  icon: string;
  color: string;
  route?: string;
  action?: () => void;
}

const router = useRouter();
const $q = useQuasar();

const quickActions: QuickAction[] = [
  {
    id: 'add-language',
    label: 'Add Language',
    icon: 'add_circle',
    color: 'primary',
    route: '/languages?action=new',
  },
  {
    id: 'create-level',
    label: 'Create Level',
    icon: 'layers',
    color: 'secondary',
    action: () => {
      $q.notify({
        message: 'Please select a language first',
        position: 'top',
        timeout: 2000,
      });
      void router.push('/languages');
    },
  },
  {
    id: 'add-words',
    label: 'Add Words',
    icon: 'text_fields',
    color: 'accent',
    action: () => {
      $q.notify({
        message: 'Please select a level first',
        position: 'top',
        timeout: 2000,
      });
      void router.push('/languages');
    },
  },
  {
    id: 'view-reports',
    label: 'View Reports',
    icon: 'analytics',
    color: 'positive',
    route: '/analytics',
  },
];

const otherActions: QuickAction[] = [
  {
    id: 'export-data',
    label: 'Export Data',
    icon: 'file_download',
    color: 'info',
    action: () => {
      $q.notify({
        message: 'Export feature coming soon',
        position: 'top',
        timeout: 2000,
      });
    },
  },
  {
    id: 'import-data',
    label: 'Import Data',
    icon: 'file_upload',
    color: 'info',
    action: () => {
      $q.notify({
        message: 'Import feature coming soon',
        position: 'top',
        timeout: 2000,
      });
    },
  },
  {
    id: 'system-settings',
    label: 'System Settings',
    icon: 'settings',
    color: 'grey-7',
    action: () => {
      $q.notify({
        message: 'Settings page coming soon',
        position: 'top',
        timeout: 2000,
      });
    },
  },
];

function handleAction(action: QuickAction) {
  if (action.route) {
    void router.push(action.route);
  } else if (action.action) {
    action.action();
  }
}
</script>

<style lang="scss" scoped>
.quick-actions {
  height: 100%;
}
</style>
