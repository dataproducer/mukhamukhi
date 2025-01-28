<script setup lang="ts">
import { computed } from 'vue'
import { formatValue } from '@/utils/number'

const props = defineProps<{
  sum?: number
  total?: number
  isLoading: boolean
  size?: 'sm' | 'base'
}>()
const card = computed(() => ({
  title: 'Nameplate Energy',
  value: props.sum,
  unit: 'MWh',
  stats: [
    {
      label: formatValue(props.total || 0, 2) + ' MWh total stored energy',
      bulletClass: 'bg-green-100 h-4',
      icon: 'arrow',
      iconClass: 'rotate-90',
    },
  ],
}))
</script>
<template>
  <ValueCard :card="card" :isLoading="isLoading" :size="size" />
</template>
