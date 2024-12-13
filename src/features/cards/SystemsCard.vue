<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  systems: number
  customers: number
  blocks?: number
  isLoading: boolean
  size?: 'sm' | 'base'
}>()
const card = computed(() => ({
  title: 'Systems',
  value: props.systems,
  stats: [
    { label: props.customers + ' Customers', bulletClass: 'bg-clover h-4' },
    ...(props.blocks !== undefined
      ? [{ label: props.blocks + ' Blocks', bulletClass: 'bg-eos-greenery h-4' }]
      : [{ label: '' }]),
  ],
}))
</script>
<template>
  <ValueCard :card="card" :isLoading="isLoading" :size="size" />
</template>
