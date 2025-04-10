<script setup lang="ts">
import { computed, ref } from 'vue'
import { greenery, forest, pear } from '@/config/colors'
import type { Trends, TrendTypes } from '@/api/types'
import { useRoute, useRouter } from 'vue-router'

const extraData = ref<Record<number, string>>({})

const route = useRoute()
const router = useRouter()

const props = withDefaults(
  defineProps<{
    data: Trends
    metrics?: TrendTypes[]
    isLoading: boolean
  }>(),
  {
    metrics: () => [
      'temp',
      'runtime',
      'soc',
      'discharge_duration',
      'energy_discharged',
      'power',
      'voltage',
      'current',
    ],
  },
)

const chartOptions = ref({
  chart: {
    type: 'line',
    animations: {
      enabled: true,
      easing: 'linear',
    },
    toolbar: {
      show: false,
    },
  },
  xaxis: {
    type: 'datetime',
    // range: 25000, // Display last 25 seconds
    // tickAmount: 5, // Show 5 ticks, corresponding to every 5 seconds
    labels: {
      datetimeFormatter: {
        second: 'MM/dd', // Display hours, minutes, and seconds for second-level granularity
      },
    },
  },
  yaxis: {
    decimalsInFloat: 0, // Remove decimals
    labels: {
      formatter: (val: number) => val.toLocaleString(), // Add commas for thousands
    },
  },
  stroke: {
    curve: 'smooth',
  },
  colors: [pear, forest, greenery],
  tooltip: {
    shared: true, // Show all values at a given time
    custom: function ({
      series,
      seriesIndex,
      dataPointIndex,
      w,
    }: {
      series: number[][]
      seriesIndex: number
      dataPointIndex: number
      w: { globals: { seriesX: number[][]; seriesNames: string[] } }
    }) {
      const timestamp = w.globals.seriesX[seriesIndex][dataPointIndex]
      const associatedData = extraData.value[timestamp] || 'No additional info'

      const seriesTooltip = series
        .map((s, idx) => `<div>${w.globals.seriesNames[idx]}: ${s[dataPointIndex]}</div>`)
        .join('')

      return `
        <div style="padding: 8px; border-radius: 4px; background: #fff; box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);">
          <div style="font-weight: bold; margin-bottom: 8px;">${new Date(timestamp).toDateString()}</div>
          ${seriesTooltip}
          <!-- <div style="margin-top: 8px; font-style: italic;">Extra Data: ${associatedData}</div> -->
        </div>
      `
    },
  },
  legend: { show: false },
})

const metricsLabels = {
  temp: 'Temperature (°C)',
  power: 'Power (kW)',
  soc: 'SoC',
  discharge_duration: 'Discharge Duration (h)',
  energy_discharged: 'Energy Discharged (MWh)',
  energy_charged: 'Energy Charged (MWh)',
  components: 'Components',
  runtime: 'Runtime (h)',
  discharge_run_time: 'Discharge Run Time (h)',
  voltage: 'Voltage (V)',
  current: 'Current (A)',
}

const selectedMetric = computed(() => (route.query.trend || 'temp') as TrendTypes)

const reference = [
  { color: greenery, label: 'min' },
  { color: pear, label: 'max' },
  { color: forest, label: 'avg' },
  { color: pear, label: 'total' },
  { color: pear, label: 'count' },
]

const selectedData = computed(
  () =>
    props.data[selectedMetric.value]?.value.series.filter((group) => group.data.length > 0) || [],
)
const selectedDataGroups = computed(() => selectedData.value.map((group) => group.name))
const selectedReferences = computed(() =>
  reference.filter((ref) => selectedDataGroups.value.includes(ref.label)),
)

const setCurrentTrend = (trend: TrendTypes) => {
  router.push({
    query: {
      ...route.query,
      trend,
    },
  })
}
</script>
<template>
  <div class="bordered none h-full flex flex-col p-4">
    <div class="flex gap-5">
      <Button
        v-for="metric in metrics"
        :key="metric"
        @click="() => setCurrentTrend(metric)"
        :variant="selectedMetric === metric ? undefined : 'outline'"
        class="capitalize"
      >
        {{ metricsLabels[metric] }}
      </Button>
    </div>
    <div id="chart" class="flex-grow pt-5">
      <div class="skeleton h-full" v-if="props.isLoading" />
      <apexchart
        type="line"
        :options="chartOptions"
        :series="selectedData || []"
        height="100%"
        v-else
      />
    </div>
    <ul class="mt-5 flex gap-5">
      <li v-for="ref in selectedReferences" :key="ref.label" class="inline-flex items-center gap-2">
        <span class="h-5 w-5 rounded-full" :style="{ backgroundColor: ref.color }" />
        <span class="text-xs">{{ ref.label }}</span>
      </li>
    </ul>
  </div>
</template>
