<script setup lang="ts">
import { computed } from 'vue'
import type { Card } from '@/components/Cards/types'
import { makeLabel } from '@/components/Cards'

const props = defineProps<{
  title?: string
  temp?: number
  min?: number
  max?: number
  unit?: string
  isLoading: boolean
  size?: 'sm' | 'base'
}>()

const card = computed(() => {
  const card: Card = {
    title: props.title ?? 'Temp',
    value: props.temp ?? 0,
    unit: props.unit ?? 'ºC',
  }
  card.stats = card.stats || []
  if (props.min !== null && props.min !== undefined) {
    card.stats.push({
      label: makeLabel(props.min, `${card.unit} min`, props.isLoading),
      bulletClass: 'bg-clover h-4',
    })
  }

  if (props.max !== null && props.max !== undefined) {
    card.stats.push({
      label: makeLabel(props.max, `${card.unit} max`, props.isLoading),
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
      <CardValue>
        <template #default> {{ card.value }} </template>
        <template #unit> {{ card.unit }} </template>
      </CardValue>
    </template>
    <template #stats>
      <CardStat v-for="stat in card.stats" :key="stat.label">
        <template #bullet><CardBullet :color="stat.bulletClass" /></template>
        <template #default>{{ stat.label }}</template>
      </CardStat>
    </template>
  </Card>
</template>
