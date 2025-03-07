<script setup lang="ts">
import { computed } from 'vue'
import type { Card } from '@/components/ValueCard/types'
import { formatValue } from '@/utils/number'
import CardTrack from '@/components/CardTrack/CardTrack.vue'

const props = defineProps<{
  power?: number
  active?: number
  inactive?: number
  charging?: number
  discharging?: number
  resting?: number
  isLoading: boolean
  size?: 'sm' | 'base'
}>()

const card = computed(() => {
  const card: Card = {
    title: 'Power',
    value: formatValue(props?.power || 0, 2),
    unit: 'MW',
  }
  card.stats = card.stats || []

  if (props.charging !== undefined)
    card.stats.push({ label: props.charging + ' charging', bulletClass: 'bg-pear h-4' })

  if (props.discharging !== undefined)
    card.stats.push({ label: props.discharging + ' discharging', bulletClass: 'bg-clover h-4' })

  if (props.resting !== undefined)
    card.stats.push({ label: props.resting + ' resting', bulletClass: 'bg-blue-300 h-4' })

  if (props.active !== undefined)
    card.stats.push({ label: props.active + '  active', bulletClass: 'bg-clover h-4' })

  if (props.inactive !== undefined)
    card.stats.push({ label: props.inactive + ' inactive', bulletClass: 'bg-pear h-4' })

  return card
})
</script>
<template>
  <ValueCard :card="card" :isLoading="isLoading" :size="size" />
</template>
