<script setup lang="ts">
import { computed } from 'vue'
import {
  SystemsCard,
  NameplateCard,
  ChargeDischargeCard,
  DischargeDurationCard,
} from '@/features/overview/cards'
import useOverviewStore from '@/features/overview/useOverview'
import type { Card } from '@/components/ValueCard/types'

const { data, isLoading, error } = useOverviewStore()
const cards = computed<(Card | [Card, Card])[]>(() => [
  {
    title: 'Systems',
    value: data.value?.system_count,
    stats: [
      { label: data.value?.customer_count + ' Customers', bulletClass: 'bg-clover h-4' },
      { label: data.value?.block_count + ' Blocks', bulletClass: 'bg-eos-greenery h-4' },
    ],
  },
  //   {
  //     title: 'Blocks',
  //     value: 6523,
  //     stats: [
  //       { label: '128 Customers', bulletClass: 'bg-green-100 h-4' },
  //       { label: '3 charging', bulletClass: 'bg-yellow-100 h-4' },
  //     ],
  //   },
  //   [
  //     {
  //       title: 'Global Energy',
  //       value: 6523,
  //       unit: 'kWh',
  //       toggle: {
  //         label: 'Charging',
  //         buttonClass: 'bg-yellow-100',
  //         icon: 'ArrowIcon',
  //         iconClass: 'rotate-90',
  //       },
  //       stats: [
  //         {
  //           label: '182 global run-time hours',
  //           bulletClass: 'bg-yellow-100 h-4',
  //           icon: 'arrow',
  //           iconClass: 'rotate-90',
  //         },
  //       ],
  //     },
  //     {
  //       title: 'Global Energy',
  //       value: 300,
  //       unit: 'kWh',
  //       toggle: {
  //         label: 'Discharging',
  //         buttonClass: 'bg-green-100',
  //         icon: 'arrow',
  //         iconClass: '-rotate-90',
  //       },
  //       stats: [
  //         {
  //           label: 'MISSING THIS LABEL',
  //           bulletClass: 'bg-green-100 h-4',
  //           icon: 'ArrowIcon',
  //           iconClass: '-rotate-90',
  //         },
  //       ],
  //     },
  //   ],
  //   {
  //     title: 'Average Discharge Duration',
  //     value: 352,
  //     stats: [
  //       { label: '18% 4-6 hours', bulletClass: 'bg-eos-greenery h-4' },
  //       { label: '36% 6-10 hours', bulletClass: 'bg-clover h-4' },
  //       { label: '26% 10+ hours', bulletClass: 'bg-eos-forest h-4' },
  //     ],
  //     chart: {
  //       component: 'donut-chart',
  //       series: [20, 18, 36, 26],
  //       labels: ['< 4 hours', '4-6 hours', '6-10 hours', '10+ hours'],
  //     },
  //   },
  //   {
  //     title: 'SoC',
  //     value: 64,
  //     unit: '%',
  //     stats: [
  //       { label: '32% min', bulletClass: 'bg-blue-100 h-4' },
  //       { label: '82% max', bulletClass: 'bg-green-100 h-4' },
  //     ],
  //   },
])
</script>
<template>
  <div class="h-full w-full flex gap-12">
    {{ data }}
    <div class="h-full min-w-[330px] w-[330px] flex flex-col gap-12 overflow-auto">
      <ValueCard v-for="(card, i) in cards" :key="i" :card="card" />
      <SystemsCard class="flex-none" />
      <NameplateCard class="flex-none" />
      <ChargeDischargeCard class="flex-none" />
      <DischargeDurationCard class="flex-none" />
    </div>

    <div class="w-full flex justify-center p-10">
      <div class="aspect-square h-full max-h-full max-w-full"><RingChartTest /></div>
    </div>
  </div>
</template>
