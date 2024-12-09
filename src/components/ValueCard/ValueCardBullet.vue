<script setup lang="ts">
import { computed } from 'vue'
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
  <span class="border-box aspect-square inline-flex rounded-full p-[2px]">
    <Icon
      v-if="icon"
      :name="icon"
      class="h-full w-full transform text-midnight"
      :class="transform"
    />
  </span>
</template>
