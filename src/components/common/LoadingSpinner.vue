<template>
  <div class="loading-spinner">
    <q-spinner :color="color" :size="size" :thickness="thickness" />
    <div v-if="label" class="loading-label q-mt-sm">
      {{ label }}
    </div>
  </div>
</template>

<script setup lang="ts">
interface Props {
  color?: string;
  size?: string;
  thickness?: number;
  label?: string;
}

withDefaults(defineProps<Props>(), {
  color: 'primary',
  size: '3em',
  thickness: 5,
  label: '',
});
</script>

<style lang="scss" scoped>
.loading-spinner {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.loading-label {
  font-size: 14px;
  color: $grey-7;
}
</style>
