<script setup lang="ts">
import { computed } from 'vue'
import { formatValue } from '@/utils/number'

const props = defineProps<{
  averageDuration?: number
  lessThan4?: number
  between4And6?: number
  between6And10?: number
  greaterThan10?: number
  isLoading?: boolean
  size?: 'sm' | 'base'
}>()
const card = computed(() => ({
  title: 'Average Discharge Duration',
  value: formatValue(props.averageDuration || 0, 2),
  stats: [
    {
      label: props.between4And6 + '% 4-6 hours',
      bulletClass: 'bg-eos-greenery h-4',
    },
    {
      label: props.between6And10 + '% 6-10 hours',
      bulletClass: 'bg-clover h-4',
    },
    {
      label: props.greaterThan10 + '% 10+ hours',
      bulletClass: 'bg-eos-forest h-4',
    },
  ],
  chart: {
    component: 'donut-chart',
    series: [
      props.lessThan4 || 0,
      props.between4And6 || 0,
      props.between6And10 || 0,
      props.greaterThan10 || 0,
    ],
    labels: ['< 4 hours', '4-6 hours', '6-10 hours', '10+ hours'],
  },
}))
</script>
<template>
  <ValueCard :card="card" :isLoading="isLoading" :size="size" />
</template>
