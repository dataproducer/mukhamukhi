<script setup lang="ts">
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
    <span class="text-sm"><slot /></span>
  </div>
</template>
