<script setup lang="ts">
import { computed } from 'vue'
import type { Card } from '@/components/ValueCard/types'
import { formatValue } from '@/utils/number'

const props = defineProps<{
  power?: number
  active?: number
  inactive?: number
  isLoading: boolean
  size?: 'sm' | 'base'
}>()

const card = computed(() => {
  const card: Card = {
    title: 'Power',
    value: formatValue(props?.power || 0, 2),
    unit: 'MWh',
  }
  card.stats = card.stats || []
  card.stats.push({ label: props.active + ' active strings', bulletClass: 'bg-green-100 h-4' })
  card.stats.push({ label: props.inactive + ' offline strings', bulletClass: 'bg-yellow-100 h-4' })

  return card
})
</script>
<template>
  <ValueCard :card="card" :isLoading="isLoading" :size="size" />
</template>
