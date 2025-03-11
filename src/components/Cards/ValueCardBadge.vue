<script setup lang="ts">
import { computed } from 'vue'
const { dir, mode, stat } = defineProps<{
  dir: 'up' | 'down' | 'in' | 'out' | 'none'
  mode: 'blue' | 'red' | 'green' | 'yellow'
  stat: string
}>()

const background = computed(() => {
  if (mode === 'blue') return 'bg-blue-100'
  if (mode === 'green') return 'bg-green-100'
  if (mode === 'yellow') return 'bg-yellow-100'
  if (mode === 'red') return 'bg-red-100'
  return ''
})
</script>
<template>
  <div>
    <div class="inline-flex items-center gap-2 px-2 py-1" :class="[background]">
      <ValueCardIcon :dir="dir" :mode="mode" class="h-4" />
      <span class="text-xs">{{ stat }}</span>
    </div>
  </div>
</template>
