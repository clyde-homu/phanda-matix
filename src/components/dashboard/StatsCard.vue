<template>
  <q-card class="stats-card" :class="`stats-card--${color}`">
    <q-card-section>
      <div class="row items-center justify-between">
        <div class="col">
          <div class="stats-card__value">{{ formattedValue }}</div>
          <div class="stats-card__label">{{ label }}</div>
        </div>
        <div class="col-auto">
          <q-icon :name="icon" size="3em" class="stats-card__icon" />
        </div>
      </div>
      <div v-if="trend" class="stats-card__trend q-mt-sm">
        <q-icon
          :name="trend > 0 ? 'trending_up' : 'trending_down'"
          :color="trend > 0 ? 'positive' : 'negative'"
          size="sm"
        />
        <span :class="trend > 0 ? 'text-positive' : 'text-negative'"> {{ Math.abs(trend) }}% </span>
        <span class="text-grey-7 q-ml-xs">vs last week</span>
      </div>
    </q-card-section>
  </q-card>
</template>

<script setup lang="ts">
import { computed } from 'vue';

interface Props {
  value: number | string;
  label: string;
  icon: string;
  color?: 'primary' | 'secondary' | 'accent' | 'positive' | 'negative' | 'info' | 'warning';
  format?: 'number' | 'percent' | 'currency';
  trend?: number;
}

const props = withDefaults(defineProps<Props>(), {
  color: 'primary',
  format: 'number',
});

const formattedValue = computed(() => {
  if (typeof props.value === 'string') return props.value;

  switch (props.format) {
    case 'percent':
      return `${props.value}%`;
    case 'currency':
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
      }).format(props.value);
    default:
      return new Intl.NumberFormat('en-US').format(props.value);
  }
});
</script>

<style lang="scss" scoped>
.stats-card {
  height: 100%;
  transition:
    transform 0.2s,
    box-shadow 0.2s;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  }

  &__value {
    font-size: 2rem;
    font-weight: 600;
    line-height: 1.2;
  }

  &__label {
    font-size: 0.875rem;
    color: $grey-7;
    margin-top: 4px;
  }

  &__icon {
    opacity: 0.3;
  }

  &__trend {
    display: flex;
    align-items: center;
    gap: 4px;
    font-size: 0.75rem;
  }

  // Color variants
  &--primary {
    .stats-card__value {
      color: $primary;
    }
    .stats-card__icon {
      color: $primary;
    }
  }

  &--secondary {
    .stats-card__value {
      color: $secondary;
    }
    .stats-card__icon {
      color: $secondary;
    }
  }

  &--accent {
    .stats-card__value {
      color: $accent;
    }
    .stats-card__icon {
      color: $accent;
    }
  }

  &--positive {
    .stats-card__value {
      color: $positive;
    }
    .stats-card__icon {
      color: $positive;
    }
  }

  &--negative {
    .stats-card__value {
      color: $negative;
    }
    .stats-card__icon {
      color: $negative;
    }
  }

  &--info {
    .stats-card__value {
      color: $info;
    }
    .stats-card__icon {
      color: $info;
    }
  }

  &--warning {
    .stats-card__value {
      color: $warning;
    }
    .stats-card__icon {
      color: $warning;
    }
  }
}
</style>
