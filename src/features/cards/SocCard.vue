<script setup lang="ts">
import { computed } from 'vue'
import { formatValue } from '@/utils/number'

const props = defineProps<{
  average: number
  min: number
  max: number
  isLoading: boolean
  size?: 'sm' | 'base'
}>()
const card = computed(() => ({
  title: 'SoC',
  value: formatValue(props.average, 2),
  unit: '%',
  stats: [
    { label: formatValue(props.min, 2) + '% min', bulletClass: 'bg-blue-100 h-4' },
    { label: formatValue(props.max, 2) + '% max', bulletClass: 'bg-green-100 h-4' },
  ],
}))
</script>
<template>
  <ValueCard :card="card" :isLoading="isLoading" :size="size" />
</template>
