<script setup lang="ts">
import { formatValue } from '@/utils/number'
import { formatVariance } from './utils'

type Stats = {
  variance?: number
  in?: string
  out?: string
  up?: string
  down?: string
}

type Card = {
  title: string
  value?: number
  unit?: string
  graph?: string
  stats?: Stats
}

withDefaults(
  defineProps<{ card: Card; period?: 'day' | 'week' | 'month'; isLoading?: boolean }>(),
  {
    period: 'day',
    isLoading: false,
  },
)

function getStatDirection(key: string, stats: Stats): 'up' | 'down' | 'in' | 'out' | 'none' {
  if (key === 'variance') return stats.variance && stats.variance > 0 ? 'up' : 'down'
  if (key === 'in' || key === 'out') return key
  return 'none'
}

function getStatMode(key: string, stats: Stats): 'blue' | 'red' | 'green' | 'yellow' {
  if (key === 'variance') return stats.variance && stats.variance > 0 ? 'blue' : 'red'
  if (key === 'in' || key === 'up') return 'green'
  if (key === 'out' || key === 'down') return 'yellow'
  return 'green'
}
</script>

<template>
  <div class="bordered min-w-[330px] overflow-hidden bg-white px-8 py-3 text-midnight">
    <transition name="fade" mode="out-in">
      <!-- Removed key usage and ensured only one root element per condition -->
      <ValueCardSkeleton v-if="isLoading" />
      <div v-else>
        <div class="h-7 flex items-center justify-between">
          <slot name="title" :card="card">
            <ValueCardTitle>{{ card?.title }}</ValueCardTitle>
          </slot>
        </div>
        <div class="h-18 flex items-center justify-between">
          <slot name="value" :card="card">
            <ValueCardValue>
              {{ card.value && formatValue(card?.value) }}
              <template #unit>{{ card.unit }}</template>
            </ValueCardValue>
            <slot name="graph" :card="card" />
          </slot>
        </div>
        <slot name="stats" :card="card">
          <template v-if="card.stats">
            <ValueCardStat
              v-for="(value, key) in card?.stats"
              :key="key"
              class="mt-2"
              :dir="getStatDirection(key, card.stats)"
              :mode="getStatMode(key, card.stats)"
            >
              {{ key === 'variance' ? formatVariance(card.stats?.variance || 0, period) : value }}
            </ValueCardStat>
          </template>
        </slot>
      </div>
    </transition>
  </div>
</template>
