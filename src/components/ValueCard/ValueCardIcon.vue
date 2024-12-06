<script setup lang="ts">
import { computed } from 'vue'
const { dir, mode } = defineProps<{
  dir: 'up' | 'down' | 'in' | 'out' | 'none'
  mode: 'blue' | 'green' | 'yellow' | 'red'
}>()

const icon = computed(() => {
  if (dir === 'none') return ''
  return dir === 'up' || dir === 'down' ? 'chevron' : 'arrow'
})
const transform = computed(() => {
  if (dir === 'up') return 'rotate-0'
  if (dir === 'down') return 'rotate-180'
  if (dir === 'in') return '-rotate-90'
  if (dir === 'out') return 'rotate-90'
  return ''
})
const background = computed(() => {
  if (mode === 'blue') return 'bg-blue-100'
  if (mode === 'green') return 'bg-green-100'
  if (mode === 'yellow') return 'bg-yellow-100'
  if (mode === 'red') return 'bg-red-100'
  return ''
})
</script>
<template>
  <span
    class="border-box aspect-square inline-flex rounded-full p-[2px]"
    :class="[transform, background]"
  >
    <Icon v-if="icon" :name="icon" class="h-full w-full transform text-midnight" />
  </span>
</template>
