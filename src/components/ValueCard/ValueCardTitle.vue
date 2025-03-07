<script setup lang="ts">
import { computed } from 'vue'
const props = withDefaults(
  defineProps<{
    size?: 'base' | 'sm'
  }>(),
  {
    size: 'base',
  },
)

const textSize = computed(() => (props.size === 'base' ? 'text-base' : 'text-sm'))
</script>
<template>
  <h3 class="text-nowrap font-bold" :class="[textSize]"><slot /></h3>
</template>
