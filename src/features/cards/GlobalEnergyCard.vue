<script setup lang="ts">
import { computed } from 'vue'
import { formatValue } from '@/utils/number'
import type { Card } from '@/components/ValueCard/types'

const props = defineProps<{
  charging?: number
  discharging?: number
  globalRuntime?: number
  isLoading: boolean
  size?: 'sm' | 'base'
}>()
const card = computed((): [Card, Card] => [
  {
    title: 'Global Energy',
    value: formatValue(props.globalRuntime || 0, 2),
    unit: 'MWh',
    toggle: {
      label: 'Discharging',
      buttonClass: 'bg-green-100',
      icon: 'arrow',
      iconClass: '-rotate-90',
      tooltip: 'Click to toggle between charging and discharging',
    },
    stats: [
      {
        label: formatValue(props.globalRuntime || 0, 2) + ' global run-time hours',
        bulletClass: 'bg-green-100 h-4',
        icon: 'arrow',
        iconClass: '-rotate-90',
      },
    ],
  },
  {
    title: 'Global Energy',
    value: formatValue(props.charging || 0, 2),
    unit: 'MWh',
    toggle: {
      label: 'Charging',
      buttonClass: 'bg-yellow-100',
      icon: 'ArrowIcon',
      iconClass: 'rotate-90',
      tooltip: 'Click to toggle between charging and discharging',
    },
    stats: [
      {
        label: formatValue(props.globalRuntime || 0, 2) + ' global run-time hours',
        bulletClass: 'bg-green-100 h-4',
        icon: 'arrow',
        iconClass: '-rotate-90',
      },
    ],
  },
])
</script>
<template>
  <ValueCard :card="card" :isLoading="isLoading" :size="size" />
</template>
