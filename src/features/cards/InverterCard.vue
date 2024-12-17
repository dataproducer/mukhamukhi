<script setup lang="ts">
import { computed } from 'vue'
import type { Card } from '@/components/ValueCard/types'

const props = defineProps<{
  blocks?: number
  inverters?: number
  isLoading: boolean
  size?: 'sm' | 'base'
}>()

const card = computed(() => {
  const card: Card = {
    title: 'Inverters',
    value: props.inverters,
  }
  card.stats = card.stats || []
  if (props.blocks !== undefined) {
    card.stats.push({ label: props.blocks + ' Blocks', bulletClass: 'bg-eos-greenery h-4' })
  }
  return card
})
</script>
<template>
  <ValueCard :card="card" :isLoading="isLoading" :size="size" />
</template>
