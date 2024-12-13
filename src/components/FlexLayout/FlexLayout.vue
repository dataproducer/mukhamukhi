<script setup lang="ts">
import { computed } from 'vue'
const props = defineProps<{
  horizontal?: boolean
}>()
const direction = computed(() => (props.horizontal ? 'flex-row' : 'flex-col'))
</script>
<template>
  <div class="max-h-full flex overflow-hidden" :class="[direction]">
    <slot></slot>
  </div>
</template>
