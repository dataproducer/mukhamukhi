<script setup lang="ts">
import { computed } from 'vue'
import type { Card } from '@/components/Cards/types'
import { makeLabel } from '@/components/Cards'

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
    value: props.temp !== null ? props.temp + 'ºC' : '',
  }
  card.stats = card.stats || []
  card.stats.push({
    label: makeLabel(props.min, 'ºC min', props.isLoading),
    bulletClass: 'bg-clover h-4',
  })

  card.stats.push({
    label: makeLabel(props.max, 'ºC max', props.isLoading),
    bulletClass: 'bg-pear h-4',
  })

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
