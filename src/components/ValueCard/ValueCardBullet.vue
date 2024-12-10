<script setup lang="ts">
import { computed } from 'vue'

import { useLoadingState } from '@/composables/useLoadingState'

const isLoading = useLoadingState()

const props = withDefaults(
  defineProps<{
    dir: 'up' | 'down' | 'in' | 'out' | 'none'
  }>(),
  { dir: 'none' },
)

const icon = computed(() => {
  if (props.dir === 'none') return ''
  return props.dir === 'up' || props.dir === 'down' ? 'chevron' : 'arrow'
})
const transform = computed(() => {
  if (props.dir === 'up') return 'rotate-0'
  if (props.dir === 'down') return 'rotate-180'
  if (props.dir === 'in') return '-rotate-90'
  if (props.dir === 'out') return 'rotate-90'
  return ''
})
</script>
<template>
  <!-- <transition name="fade" mode="out-in"> -->
  <span class="border-box skeleton aspect-square inline-flex rounded-full p-[2px]" v-if="isLoading"
    >&nbsp;</span
  >
  <span class="border-box aspect-square inline-flex rounded-full p-[2px]" v-else>
    <Icon
      v-if="icon"
      :name="icon"
      class="h-full w-full transform text-midnight transition-all transition-duration-300"
      :class="transform"
    />
  </span>
  <!-- </transition> -->
</template>
