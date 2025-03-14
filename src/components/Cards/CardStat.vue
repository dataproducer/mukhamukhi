<script setup lang="ts">
import { computed } from 'vue'
import { useLoadingState } from '@/composables/useLoadingState'

const isLoading = useLoadingState()

const props = withDefaults(
  defineProps<{
    dir?: 'up' | 'down' | 'in' | 'out' | 'none'
    mode?: 'blue' | 'red' | 'green' | 'yellow'
    size?: 'base' | 'sm'
    config?: {
      label: string
      bulletClass?: string
      icon?: string
      iconClass?: string
    }
  }>(),
  {
    dir: 'none',
    mode: 'blue',
    size: 'base',
  },
)

const textSize = computed(() => (props.size === 'base' ? 'text-sm' : 'text-xs'))
</script>
<template>
  <div class="inline-flex flex-nowrap items-center gap-2">
    <slot name="bullet"></slot>
    <div class="skeleton w-30 text-sm" v-if="isLoading">&nbsp;</div>
    <div :class="[textSize]" class="whitespace-nowrap" v-else>
      <slot>{{ config?.label }}</slot>
    </div>
  </div>
</template>
