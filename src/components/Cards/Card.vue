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
    class="relative border border-border border-solid bg-white dark:(green-overlay border-titanium text-titanium) px-5 pb-4 pt-3 text-midnight"
  >
    <div class="h-6"><slot name="title"></slot></div>

    <div class="flex gap-4">
      <div>
        <div class="mt-1 h-10"><slot name="value"></slot></div>
        <div class="mt-2"><slot name="stats"></slot></div>
      </div>
      <div class="flex-grow">
        <slot name="chart"></slot>
      </div>
    </div>
  </div>
</template>
