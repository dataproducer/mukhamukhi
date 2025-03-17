<script setup lang="ts">
import { computed } from 'vue'

import { provideLoadingState } from '@/composables/useLoadingState'

const props = withDefaults(
  defineProps<{
    isLoading?: boolean
  }>(),
  {
    isLoading: false,
  },
)

provideLoadingState(computed(() => props.isLoading))
</script>
<template>
  <div
    class="blur-overlay text-foreground relative border border-border border-titanium border-solid bg-white px-5 pb-4 pt-3"
  >
    <div class="h-6"><slot name="title"></slot></div>

    <div class="flex gap-4">
      <div>
        <div class="mt-1 h-10"><slot name="value"></slot></div>
        <slot name="toggle"></slot>
        <div class="mt-2"><slot name="stats"></slot></div>
      </div>
      <div class="flex-grow">
        <slot name="chart"></slot>
      </div>
    </div>
  </div>
</template>
