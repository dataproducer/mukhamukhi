<script setup lang="ts">
import { computed, ref } from 'vue'
import { provideLoadingState } from '@/composables/useLoadingState'
import type { Card } from './types'

const props = withDefaults(
  defineProps<{
    card: Card | [Card, Card]
    period?: 'day' | 'week' | 'month'
    isLoading?: boolean
    size?: 'base' | 'sm'
  }>(),
  {
    period: 'day',
    isLoading: false,
    size: 'base',
  },
)

provideLoadingState(computed(() => props.isLoading))

const mode = ref<0 | 1>(0)
const _card = computed(() => (Array.isArray(props.card) ? props.card[mode.value] : props.card))
const cardPadding = computed(() => (props.size === 'base' ? 'px-8 py-4' : 'py-[6px] px-[10px]'))
const buttonTranslate = computed(() =>
  props.size === 'base' ? 'translate-x-[16px]' : 'translate-x-[4px]',
)
</script>

<template>
  <div class="bordered bg-white text-midnight" :class="[cardPadding]">
    <div class="h-7 flex items-center justify-between">
      <slot name="title" :card="card">
        <ValueCardTitle :size="size">{{ _card?.title }}</ValueCardTitle>
        <UiTooltip :tooltip-text="_card.toggle?.tooltip">
          <button
            v-if="_card.toggle"
            class="w-[120px] inline-flex translate-x-[16px] items-center gap-2 rounded-lg px-2 py-1 text-sm transition-all transition-duration-300"
            :class="[_card.toggle.buttonClass, buttonTranslate]"
            @click="mode = mode === 0 ? 1 : 0"
          >
            <span class="w-4">
              <ArrowIcon
                class="h-4 transform text-midnight transition-all transition-duration-300"
                :class="_card.toggle.iconClass" /></span
            >{{ _card.toggle.label }}
          </button>
        </UiTooltip>
      </slot>
    </div>
    <div class="flex items-center justify-between" :class="[size === 'base' ? 'h-13' : 'h-10']">
      <slot name="value" :card="card">
        <ValueCardValue :size="size">
          {{ _card.value && _card?.value }}
          <template #unit>{{ _card.unit }}</template>
        </ValueCardValue>
        <slot name="graph" :card="card">
          <DonutChart
            :series="_card.chart.series"
            :labels="_card.chart.labels"
            v-if="_card.chart && _card.chart.component === 'donut-chart'"
          />

          <div
            v-else-if="_card.chart && _card.chart.component === 'percentage-chart'"
            class="w-[30%]"
          >
            <PercentageChart :value="Number(_card.value)" />
          </div>

          <!-- TODO: register charts globally if we are going to use more than one -->
          <!-- <component :is="'DonutChart'" :series="card.graph.series" v-if="card.graph" /> -->
        </slot>
      </slot>
    </div>
    <slot name="stats" :card="card">
      <template v-if="_card.stats">
        <ValueCardStat
          v-for="(stat, key) in _card?.stats"
          :key="key"
          class="mt-2"
          :size="size"
          :config="stat"
        >
        </ValueCardStat>
      </template>
    </slot>
  </div>
</template>
