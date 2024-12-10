<script setup lang="ts">
import { useLoadingState } from '@/composables/useLoadingState'

const isLoading = useLoadingState()

const { dir, mode } = withDefaults(
  defineProps<{
    dir?: 'up' | 'down' | 'in' | 'out' | 'none'
    mode?: 'blue' | 'red' | 'green' | 'yellow'
  }>(),
  {
    dir: 'none',
    mode: 'blue',
  },
)
</script>
<template>
  <div class="flex items-center gap-2">
    <slot name="bullet"><ValueCardBullet :dir="dir" :mode="mode" class="bg-blue-100" /></slot>
    <span class="skeleton w-30 text-sm" v-if="isLoading">&nbsp;</span>
    <span class="text-sm" v-else><slot /></span>
  </div>
</template>
