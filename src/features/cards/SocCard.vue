<script setup lang="ts">
import { computed } from 'vue'
import { formatValue } from '@/utils/number'

const props = defineProps<{
  average?: number
  min?: number
  max?: number
  title?: string
  isLoading: boolean
  size?: 'sm' | 'base'
}>()
const card = computed(() => ({
  title: props.title || 'SoC',
  value: formatValue(props.average || 0, 2),
  unit: '%',
  stats: [
    { label: formatValue(props.min || 0, 2) + '% min', bulletClass: 'bg-clover h-4' },
    { label: formatValue(props.max || 0, 2) + '% max', bulletClass: 'bg-pear h-4' },
  ],
  // chart: {
  //   component: 'percentage-chart',
  //   series: [props.average || 0],
  // },
}))
</script>
<template>
  <ValueCard :card="card" :isLoading="isLoading" :size="size" />
</template>
