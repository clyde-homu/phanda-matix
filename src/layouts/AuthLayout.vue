<template>
  <q-layout view="lHh Lpr lFf">
    <q-page-container>
      <div class="auth-layout">
        <div class="auth-container">
          <router-view />
        </div>
      </div>
    </q-page-container>
  </q-layout>
</template>

<script setup lang="ts">
// Auth layout for login/register pages
</script>

<style lang="scss" scoped>
.auth-layout {
  min-height: 100vh;
  background: linear-gradient(135deg, #6c63ff 0%, #4ecdc4 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.auth-container {
  width: 100%;
  max-width: 450px;
}
</style>
