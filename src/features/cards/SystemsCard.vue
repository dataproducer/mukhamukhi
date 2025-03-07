<script setup lang="ts">
import { computed } from 'vue'
import { useExplicitProps } from '@/composables/useExplicitProps'
import type { Card } from '@/components/ValueCard/types'

const props = defineProps<{
  systems?: number
  customers?: number
  blocks?: number
  inverters?: number
  isLoading: boolean
  size?: 'sm' | 'base'
}>()

const { propsStatus } = useExplicitProps<typeof props>(['customers', 'blocks', 'inverters'])

const card = computed(() => {
  const card: Card = {
    title: 'Systems',
    value: props.systems,
  }
  card.stats = card.stats || []
  if (propsStatus.value.customers && (props.customers ?? 0) > 1) {
    card.stats.push({ label: props.customers + ' Customers', bulletClass: 'bg-clover h-4' })
  }
  if (propsStatus.value.blocks) {
    card.stats.push({ label: props.blocks + ' Blocks', bulletClass: 'bg-eos-greenery h-4' })
  }
  if (propsStatus.value.inverters) {
    card.stats.push({ label: props.inverters + ' Inverters', bulletClass: 'bg-eos-greenery h-4' })
  }
  return card
})
</script>
<template>
  <ValueCard :card="card" :isLoading="isLoading" :size="size" />
</template>
