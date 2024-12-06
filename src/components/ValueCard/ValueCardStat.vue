<script setup lang="ts">
const { dir, mode } = defineProps<{
  dir: 'up' | 'down' | 'in' | 'out' | 'none'
  mode: 'blue' | 'red' | 'green' | 'yellow'
}>()
</script>
<template>
  <div class="flex items-center gap-2">
    <ValueCardIcon :dir="dir" :mode="mode" class="h-4" />
    <span class="text-xs"><slot /></span>
  </div>
</template>
