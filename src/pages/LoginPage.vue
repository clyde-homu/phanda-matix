<template>
  <q-page class="flex flex-center">
    <q-card class="login-card">
      <q-card-section class="text-center">
        <div class="text-h4 text-primary q-mb-sm">PHANDA</div>
        <div class="text-subtitle1 text-grey-7">Language Learning Admin</div>
      </q-card-section>

      <q-card-section>
        <q-form @submit="onSubmit" @reset="onReset" class="q-gutter-md">
          <q-input
            filled
            v-model="email"
            label="Email"
            type="email"
            lazy-rules
            :rules="[
              (val) => (val && val.length > 0) || 'Please enter your email',
              (val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val) || 'Please enter a valid email',
            ]"
          >
            <template v-slot:prepend>
              <q-icon name="mail" />
            </template>
          </q-input>

          <q-input
            filled
            v-model="password"
            label="Password"
            :type="isPwd ? 'password' : 'text'"
            lazy-rules
            :rules="[(val) => (val !== null && val !== '') || 'Please enter your password']"
          >
            <template v-slot:prepend>
              <q-icon name="lock" />
            </template>
            <template v-slot:append>
              <q-icon
                :name="isPwd ? 'visibility_off' : 'visibility'"
                class="cursor-pointer"
                @click="isPwd = !isPwd"
              />
            </template>
          </q-input>

          <div class="row items-center">
            <q-checkbox v-model="rememberMe" label="Remember me" color="primary" />
          </div>

          <div>
            <q-btn
              label="Login"
              type="submit"
              color="primary"
              class="full-width"
              size="lg"
              :loading="loading"
            />
          </div>
        </q-form>
      </q-card-section>
    </q-card>
  </q-page>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useQuasar } from 'quasar';

const router = useRouter();
const $q = useQuasar();

// Form data
const email = ref('');
const password = ref('');
const rememberMe = ref(false);
const isPwd = ref(true);
const loading = ref(false);

// Simulated admin users for development
const ADMIN_USERS = [
  {
    id: 'admin-001',
    email: 'admin@phanda.com',
    password: 'admin123',
    username: 'Admin User',
    role: 'admin',
    permissions: ['all'],
  },
];

const onSubmit = async () => {
  loading.value = true;

  try {
    // Simulate API call delay
    await new Promise((resolve) => setTimeout(resolve, 1000));

    // Check credentials against simulated users
    const user = ADMIN_USERS.find((u) => u.email === email.value && u.password === password.value);

    if (user) {
      // Simulate successful login
      const accessToken = 'simulated-jwt-token-' + Date.now();
      const refreshToken = 'simulated-refresh-token-' + Date.now();

      // Store tokens
      localStorage.setItem('accessToken', accessToken);
      localStorage.setItem('refreshToken', refreshToken);

      if (rememberMe.value) {
        localStorage.setItem('rememberMe', 'true');
      }

      // Store user info
      localStorage.setItem(
        'user',
        JSON.stringify({
          id: user.id,
          email: user.email,
          username: user.username,
          role: user.role,
          permissions: user.permissions,
        }),
      );

      $q.notify({
        type: 'positive',
        message: 'Login successful!',
        position: 'top',
      });

      // Redirect to dashboard
      void router.push('/');
    } else {
      $q.notify({
        type: 'negative',
        message: 'Invalid email or password',
        position: 'top',
      });
    }
  } catch {
    $q.notify({
      type: 'negative',
      message: 'Login failed. Please try again.',
      position: 'top',
    });
  } finally {
    loading.value = false;
  }
};

const onReset = () => {
  email.value = '';
  password.value = '';
  rememberMe.value = false;
};
</script>

<style lang="scss" scoped>
.login-card {
  width: 100%;
  max-width: 400px;
  padding: 20px;
}
</style>
