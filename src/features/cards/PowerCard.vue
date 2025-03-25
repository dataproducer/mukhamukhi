<script setup lang="ts">
import { computed } from 'vue'
import type { Card } from '@/components/Cards/types'
import { formatValue } from '@/utils/number'
import { pluralize } from '@/utils/text'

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
    value: formatValue(props?.power || 0, 0),
    unit: 'MW',
  }
  card.stats = card.stats || []

  if (props.charging !== undefined)
    card.stats.push({
      label: formatValue(props.charging || 0, 0) + ' MW charging',
      bulletClass: 'bg-pear h-4',
    })

  if (props.discharging !== undefined)
    card.stats.push({
      label: formatValue(props.discharging || 0, 0) + ' MW discharging',
      bulletClass: 'bg-clover h-4',
    })

  // if (props.resting !== undefined)
  //   card.stats.push({
  //     label: formatValue(props.resting || 0, 0) + ' MW resting',
  //     bulletClass: 'bg-blue-300 h-4',
  //   })

  if (props.active !== undefined)
    card.stats.push({
      label: `${props.active} ${pluralize('string', props.active)} active`,
      bulletClass: 'bg-clover h-4',
    })

  if (props.inactive !== undefined)
    card.stats.push({
      label: `${props.inactive} ${pluralize('string', props.inactive)} inactive`,
      bulletClass: 'bg-pear h-4',
    })

  return card
})
</script>
<template>
  <Card :isLoading="isLoading" :size="size">
    <template #title>
      <CardTitle>
        {{ card.title }}
      </CardTitle>
    </template>
    <template #value>
      <CardValue>
        {{ card.value }}
        <template #unit> MW </template>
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
