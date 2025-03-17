<script setup lang="ts">
import { computed } from 'vue'
import { useExplicitProps } from '@/composables/useExplicitProps'
import type { Card } from '@/components/Cards/types'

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
  <Card :isLoading="isLoading" :size="size">
    <template #title>
      <CardTitle>{{ card.title }}</CardTitle>
    </template>
    <template #value>
      <CardValue>{{ card.value }}</CardValue>
    </template>
    <template #stats>
      <CardStat v-for="stat in card.stats" :key="stat.label">
        <template #bullet><CardBullet :color="stat.bulletClass" /></template>
        <template #default>{{ stat.label }}</template>
      </CardStat>
    </template>
  </Card>
</template>
