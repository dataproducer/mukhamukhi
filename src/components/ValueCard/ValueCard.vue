<script setup lang="ts">
import { formatValue } from '@/utils/number'
import { formatVariance } from './utils'
type Card = {
  title: string
  value: number
  unit: string
  graph: string
  stats?: {
    variance?: number
    in?: string
    out?: string
    up?: string
    down?: string
  }
}

const { card } = withDefaults(defineProps<{ card: Card; period?: 'day' | 'week' | 'month' }>(), {
  period: 'day',
})
</script>
<template>
  <div class="bordered min-w-[330px] bg-white px-8 py-3 text-midnight">
    <slot name="title" :card="card">
      <ValueCardTitle>{{ card?.title }}</ValueCardTitle>
    </slot>
    <div class="flex items-center justify-between">
      <slot name="value" :card="card">
        <ValueCardValue class="py-3"
          >{{ card.value && formatValue(card?.value)
          }}<template #unit>{{ card.unit }}</template></ValueCardValue
        >
        <div class="h-10">
          <slot name="graph" :card="card" />
        </div>
      </slot>
    </div>
    <slot name="stats" :card="card">
      <template v-if="card.stats">
        <ValueCardStat
          v-for="(value, key) in card?.stats"
          class="mt-2"
          :key="key"
          :dir="
            key === 'variance'
              ? (card.stats.variance || 0) > 0
                ? 'up'
                : 'down'
              : key === 'in' || key === 'out'
                ? key
                : 'none'
          "
          :mode="
            key === 'variance'
              ? (card.stats.variance || 0) > 0
                ? 'blue'
                : 'red'
              : key === 'in' || key === 'up'
                ? 'green'
                : 'yellow'
          "
          >{{
            key === 'variance' ? formatVariance(card.stats?.variance || 0, period) : value
          }}</ValueCardStat
        >
      </template>
    </slot>
  </div>
</template>
