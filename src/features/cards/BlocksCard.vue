<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  blocks: number
  a: number
  b: number
  isLoading: boolean
}>()
const card = computed(() => ({
  title: 'Blocks',
  value: props.blocks,
  stats: [
    { label: props.a + ' discharging', bulletClass: 'bg-green-100 h-4' },
    { label: props.b + ' chargng', bulletClass: 'bg-yellow-100 h-4' },
  ],
}))
</script>
<template>
  <ValueCard :card="card" :isLoading="isLoading" />
</template>
