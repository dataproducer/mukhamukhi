<script setup lang="ts">
import { computed } from 'vue'
import { formatValue } from '@/utils/number'
import type { Card } from '@/components/ValueCard/types'
import { makeLabel } from '@/components/ValueCard'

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
    value: props.discharging !== null ? formatValue(props.discharging!, 2) : '',
    unit: props.discharging !== null ? 'MWh' : '',
    toggle: {
      label: 'Discharging',
      buttonClass: 'bg-green-100',
      icon: 'arrow',
      iconClass: '-rotate-90',
      tooltip: 'Click to toggle between charging and discharging',
    },
    stats: [
      {
        label: makeLabel(props.globalRuntime, ' global run-time hours', props.isLoading, (value) =>
          formatValue(value as number, 2),
        ),
        bulletClass: 'bg-green-100 h-4',
        icon: 'arrow',
        iconClass: '-rotate-90',
      },
    ],
  },
  {
    title: 'Global Energy',
    value: props.charging !== null ? formatValue(props.charging!, 2) : '',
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
        label: makeLabel(props.globalRuntime, ' global run-time hours', props.isLoading, (value) =>
          formatValue(value as number, 2),
        ),
        bulletClass: 'bg-green-100 h-4',
        icon: 'arrow',
        iconClass: '-rotate-90',
      },
    ],
  },
])
</script>
<template>
  <ValueCard :card="card" :isLoading="isLoading" :size="size" class="min-w-[250px]" />
</template>
