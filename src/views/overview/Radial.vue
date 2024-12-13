<script setup lang="ts">
import { computed } from 'vue'
import { useOverview } from '@/features/overview/useOverview'
import type { Card } from '@/components/ValueCard/types'

import { formatValue } from '@/utils/number'

const { data, isLoading } = useOverview()

// {

//   "average_soc": 14.939806405377745,
//   "minimum_soc": 0,
//   "maximum_soc": 66.74621848739496,
//   "": null,
//   "": null,
//   "discharge_percentage_less_4": 100,
//   "discharge_percentage_between_4_6": 0,
//   "discharge_percentage_between_6_10": 0,
//   "discharge_percentage_greater_10": 0,
//   "": 1373,

// }

const cards = computed<(Card | [Card, Card])[]>(() => [
  {
    title: 'Systems',
    value: data.value?.system_count,
    stats: [
      { label: data.value?.customer_count + ' Customers', bulletClass: 'bg-clover h-4' },
      { label: data.value?.block_count + ' Blocks', bulletClass: 'bg-eos-greenery h-4' },
    ],
  },
  {
    title: 'Nameplate Energy',
    value: data.value?.nameplate_sum,
    unit: 'MWh',
    stats: [
      {
        label: formatValue(data.value?.total_stored_energy, 2) + ' MWh total stored energy',
        bulletClass: 'bg-green-100 h-4',
        icon: 'arrow',
        iconClass: 'rotate-90',
      },
    ],
  },
  [
    {
      title: 'Global Energy',
      value: formatValue(data.value?.global_charge_energy, 2),
      unit: 'kWh',
      toggle: {
        label: 'Charging',
        buttonClass: 'bg-yellow-100',
        icon: 'ArrowIcon',
        iconClass: 'rotate-90',
      },
      stats: [
        {
          label: formatValue(data.value?.global_run_time_hours, 2) + ' global run-time hours',
          bulletClass: 'bg-green-100 h-4',
          icon: 'arrow',
          iconClass: 'rotate-90',
        },
      ],
    },
    {
      title: 'Global Energy',
      value: formatValue(data.value?.global_discharge_energy, 2),
      unit: 'kWh',
      toggle: {
        label: 'Discharging',
        buttonClass: 'bg-green-100',
        icon: 'arrow',
        iconClass: '-rotate-90',
      },
      stats: [
        {
          label: formatValue(data.value?.global_run_time_hours, 2) + ' global run-time hours',
          bulletClass: 'bg-green-100 h-4',
          icon: 'arrow',
          iconClass: 'rotate-90',
        },
      ],
    },
  ] as [Card, Card],
  {
    title: 'Average Discharge Duration',
    value: formatValue(data.value?.average_discharge_duration, 2),
    stats: [
      {
        label: data.value?.discharge_percentage_between_4_6 + '% 4-6 hours',
        bulletClass: 'bg-eos-greenery h-4',
      },
      {
        label: data.value?.discharge_percentage_between_6_10 + '% 6-10 hours',
        bulletClass: 'bg-clover h-4',
      },
      {
        label: data.value?.discharge_percentage_greater_10 + '% 10+ hours',
        bulletClass: 'bg-eos-forest h-4',
      },
    ],
    chart: {
      component: 'donut-chart',
      series: [
        data.value?.discharge_percentage_less_4,
        data.value?.discharge_percentage_between_4_6,
        data.value?.discharge_percentage_between_6_10,
        data.value?.discharge_percentage_greater_10,
      ],
      labels: ['< 4 hours', '4-6 hours', '6-10 hours', '10+ hours'],
    },
  } as Card,
])
</script>
<template>
  <div class="h-full w-full flex gap-12">
    <div class="h-full min-w-[330px] w-[330px] flex flex-col gap-12 overflow-auto">
      <ValueCard v-for="(card, i) in cards" :key="i" :card="card" :isLoading="isLoading" />
    </div>

    <div class="w-full flex justify-center p-10">
      <div class="aspect-square h-full h-full max-h-full max-w-full"><RingChartTest /></div>
    </div>
  </div>
</template>
