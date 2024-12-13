<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  systems: number
  customers: number
  blocks?: number
  isLoading: boolean
}>()
const card = computed(() => ({
  title: 'Systems',
  value: props.systems,
  stats: [
    { label: props.customers + ' Customers', bulletClass: 'bg-clover h-4' },
    ...(props.blocks !== undefined
      ? [{ label: props.blocks + ' Blocks', bulletClass: 'bg-eos-greenery h-4' }]
      : [{}]),
  ],
}))
</script>
<template>
  <ValueCard :card="card" :isLoading="isLoading" />
</template>
