<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  blocks?: number
  charge?: number
  discharge?: number
  isLoading: boolean
  size?: 'sm' | 'base'
}>()
const card = computed(() => ({
  title: 'Blocks',
  value: props.blocks,
  stats: [
    { label: props.discharge + ' blocks discharging', bulletClass: 'bg-green-100 h-4' },
    { label: props.charge + ' blocks chargng', bulletClass: 'bg-yellow-100 h-4' },
  ],
}))
</script>
<template>
  <ValueCard :card="card" :isLoading="isLoading" :size="size" />
</template>
