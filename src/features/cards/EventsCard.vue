<script setup lang="ts">
import { computed } from 'vue'
import type { Card } from '@/components/Cards/types'
import { makeLabel } from '@/components/Cards'

const props = defineProps<{
  events?: number
  faults?: number
  warnings?: number
  isLoading: boolean
  size?: 'sm' | 'base'
}>()

const card = computed(() => {
  const card: Card = {
    title: 'Events',
    value: props.events,
    stats: [
      {
        label: makeLabel(props.faults, ' faults', props.isLoading),
        bulletClass: 'bg-red-300 h-4',
      },
      {
        label: makeLabel(props.warnings, ' warnings', props.isLoading),
        bulletClass: 'bg-yellow-300 h-4',
      },
    ],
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
