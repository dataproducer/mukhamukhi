<script setup lang="ts">
import { computed, ref } from 'vue'
import { formatValue } from '@/utils/number'
import type { Card } from '@/components/Cards/types'
// import { makeLabel } from '@/components/ValueCard'

const props = defineProps<{
  charging?: number
  discharging?: number
  globalRuntime?: number
  isLoading: boolean
  size?: 'sm' | 'base'
}>()
const cards = computed((): [Card, Card] => [
  {
    title: 'Global Energy',
    value: props.discharging !== null ? formatValue(props.discharging!, 2) : '',
    unit: props.discharging !== null && props.discharging !== undefined ? 'MWh' : '',
  },
  {
    title: 'Global Energy',
    value:
      props.charging !== null && props.charging !== undefined
        ? formatValue(props.charging!, 2)
        : '',
    unit: 'MWh',
  },
])
const cardIndex = ref(0)
const card = computed(() => cards.value[cardIndex.value])
</script>
<template>
  <Card :card="card" :isLoading="isLoading" :size="size" class="min-w-[250px]">
    <template #title>
      <div class="flex items-center gap-2">
        <div class="text-lg font-bold">Global Energy</div>
        <UiTooltip
          tooltip-text="Shows total energy charged and discharged during the selected date range. Excludes any active charge or discharge events currently taking place"
          class="max-w-[300px]"
        >
          <InfoIcon class="h-5 w-5" />
        </UiTooltip>
      </div>
    </template>
    <template #value v-if="card.value !== undefined && card.value !== null && card.value !== ''">
      <CardValue>
        {{ card.value }}
        <template #unit> MWh </template>
      </CardValue>
    </template>
    <template #toggle>
      <div class="mt-3">
        <UiTooltip tooltip-text="Click to toggle between charged and discharged">
          <div
            class="mx-auto inline-flex overflow-hidden border border-titanium rounded-lg border-solid divide-x divide-titanium"
          >
            <button
              class="100 inline-flex items-center gap-2 px-2 px-4 py-1 text-sm text-midnight transition-all transition-duration-300"
              :class="cardIndex === 1 ? 'bg-green-100' : 'bg-gray-100 '"
              @click="cardIndex = 1"
            >
              Charged
            </button>
            <button
              class="inline-flex items-center gap-2 px-2 py-1 text-sm text-midnight transition-all transition-duration-300"
              :class="cardIndex === 0 ? 'bg-green-100' : 'bg-gray-100 '"
              @click="cardIndex = 0"
            >
              Discharged
            </button>
          </div>
        </UiTooltip>
      </div>
    </template>
  </Card>
</template>
