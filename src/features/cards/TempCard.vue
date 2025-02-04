<script setup lang="ts">
import { computed } from 'vue'
import type { Card } from '@/components/ValueCard/types'
import { makeLabel } from '@/components/ValueCard'

const props = defineProps<{
  temp?: number
  min?: number
  max?: number
  isLoading: boolean
  size?: 'sm' | 'base'
}>()

const card = computed(() => {
  const card: Card = {
    title: 'Temp',
    value: props.temp !== null ? props.temp + 'º' : '',
  }
  card.stats = card.stats || []
  card.stats.push({
    label: makeLabel(props.min, 'º min', props.isLoading),
    bulletClass: 'bg-green-100 h-4',
  })

  card.stats.push({
    label: makeLabel(props.max, 'º maxd', props.isLoading),
    bulletClass: 'bg-yellow-100 h-4',
  })

  return card
})
</script>
<template>
  <ValueCard :card="card" :isLoading="isLoading" :size="size" />
</template>
