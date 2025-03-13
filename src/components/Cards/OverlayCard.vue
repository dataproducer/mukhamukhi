<script setup lang="ts">
import { computed } from 'vue'

import { provideLoadingState } from '@/composables/useLoadingState'

const props = withDefaults(
  defineProps<{
    period?: 'day' | 'week' | 'month'
    isLoading?: boolean
    size?: 'base' | 'sm'
  }>(),
  {
    period: 'day',
    isLoading: false,
    size: 'base',
  },
)

provideLoadingState(computed(() => props.isLoading))
</script>
<template>
  <div
    class="border border-titanium border-solid bg-white dark:green-overlay px-5 pb-4 pt-3 text-titanium"
  >
    <div><slot name="title"></slot></div>
    <div class="mt-1"><slot name="value"></slot></div>
    <div class="mt-2"><slot name="stats"></slot></div>
  </div>
</template>
