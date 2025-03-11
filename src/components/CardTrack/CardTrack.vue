<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{ direction?: 'horizontal' | 'vertical' }>(), {
  direction: 'horizontal',
})

const className = computed(() => {
  return [
    props.direction === 'horizontal'
      ? 'flex-row space-x-10 w-full'
      : 'flex-col space-y-7 w-[200px]',
  ]
})
</script>
<template>
  <div class="flex items-stretch overflow-x-auto md:(overflow-hidden)" :class="className">
    <slot></slot>
  </div>
</template>
