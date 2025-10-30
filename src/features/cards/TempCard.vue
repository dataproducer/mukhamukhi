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
    value: props.temp !== null && props.temp !== undefined ? props.temp + 'ºC' : '',
  }
  card.stats = card.stats || []
  if (props.min !== null && props.min !== undefined) {
    card.stats.push({
      label: makeLabel(props.min, 'ºC min', props.isLoading),
      bulletClass: 'bg-clover h-4',
    })
  }

  if (props.max !== null && props.max !== undefined) {
    card.stats.push({
      label: makeLabel(props.max, 'ºC max', props.isLoading),
      bulletClass: 'bg-pear h-4',
    })
  }
  return card
})
</script>
<template>
  <Card :isLoading="isLoading" :size="size">
    <template #title>
      <div class="flex items-center gap-2">
        <div class="text-lg font-bold">{{ card.title }}</div>
        <UiTooltip
          tooltip-text="Based on the latest temperature sensor reading available"
          class="max-w-[300px]"
        >
          <InfoIcon class="h-5 w-5" />
        </UiTooltip>
      </div>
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
