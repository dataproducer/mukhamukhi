<script setup lang="ts">
import { computed, ref } from 'vue'
import { greenery, pear } from '@/config/colors'
import type { Trends, TrendTypes } from '@/api/types'
import { useRoute, useRouter } from 'vue-router'
import { useLabelFormatter } from './useLabelFormatter'
import { usePlotSwitchesUrlSync } from '@/features/plots/hooks/usePlotSwitchesUrlSync'
import { useDarkMode } from '@/composables/useDarkMode'

const { isDark } = useDarkMode()
type ApexLabelFormatterCtx = {
  i: number
  series: number[][]
  seriesIndex: number
  dataPointIndex: number
  w: {
    globals: {
      seriesX: number[][]
      seriesNames: string[]
    }
  }
}

const extraData = ref<Record<number, string>>({})

const labelFormatter = useLabelFormatter()

const route = useRoute()
const router = useRouter()
const { showDots } = usePlotSwitchesUrlSync()

const props = withDefaults(
  defineProps<{
    data: Trends
    measurements?: TrendTypes[]
    measurementLabels?: Partial<Record<TrendTypes, string>>
    metricLabels?: Record<string, Record<string, string>>
    isLoading: boolean
  }>(),
  {
    measurements: () => [
      'temp',
      //'runtime',
      'soc',
      'discharge_duration',
      'energy_discharged',
      'power',
      'voltage',
      'current',
    ],
  },
)

const defaultMeasurementLabels = {
  temp: 'Temperature (°C)',
  power: 'Power (kW)',
  soc: 'SoC',
  discharge_duration: 'Discharge Duration (h)',
  energy_discharged: 'Energy Discharged (kWh)',
  energy_charged: 'Energy Charged (kWh)',
  components: 'Components',
  runtime: 'Runtime (h)',
  discharge_run_time: 'Discharge Run Time (h)',
  voltage: 'Voltage (V)',
  current: 'Current (A)',
}

const selectedMetric = computed(
  () =>
    (route.query.trend && props.measurements?.includes(route.query.trend as TrendTypes)
      ? route.query.trend
      : 'temp') as TrendTypes,
)

const reference = [
  { color: greenery, label: 'min' },
  { color: pear, label: 'max' },
  { color: pear, label: 'avg' },
  { color: pear, label: 'total' },
  { color: pear, label: 'count' },
]

const selectedData = computed(
  () =>
    props.data[selectedMetric.value]?.value.series.filter((group) => group.data.length > 0) || [],
)
const selectedDataGroups = computed(() => selectedData.value.map((group) => group.name))
const selectedReferences = computed(() =>
  selectedDataGroups.value
    .map((label) => reference.find((ref) => ref.label === label))
    .filter(Boolean),
)

const setCurrentTrend = (trend: TrendTypes) => {
  router.push({
    query: {
      ...route.query,
      trend,
    },
  })
}

const chartOptions = computed(() => {
  const axisLabelColor = isDark.value ? '#ffffff' : undefined
  const gridBorderColor = isDark.value ? '#444444' : '#DDDDDD'
  const tooltipTextColor = isDark.value ? '#0f172a' : undefined

  return {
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
      labels: {
        style: {
          colors: axisLabelColor,
        },
        formatter: (val: number, timestamp: number, ctx: ApexLabelFormatterCtx) => {
          const full = ctx.i === 0 || ctx.i === ctx.w.globals.seriesX.length - 1
          return labelFormatter(val, full)
        },
      },
    },
    yaxis: {
      decimalsInFloat: 0, // Remove decimals
      labels: {
        style: {
          colors: axisLabelColor,
        },
        formatter: (val: number) => val?.toLocaleString(), // Add commas for thousands
      },
      title: {
        text:
          props.measurementLabels?.[selectedMetric.value] ||
          defaultMeasurementLabels[selectedMetric.value],
        style: { fontSize: '12px', color: axisLabelColor },
      },
    },
    stroke: {
      curve: 'straight',
      width: 3,
    },
    colors: selectedReferences.value.map((ref) => ref?.color),
    grid: {
      borderColor: gridBorderColor,
    },
    markers: {
      size: showDots.value ? 3 : 0,
      strokeWidth: 0,
      hover: { sizeOffset: 2 },
    },
    tooltip: {
      shared: true, // Show all values at a given time
      custom: function ({ series, seriesIndex, dataPointIndex, w }: ApexLabelFormatterCtx) {
        const timestamp = w.globals.seriesX[seriesIndex][dataPointIndex]
        const associatedData = extraData.value[timestamp] || 'No additional info'
        const seriesTooltip = series
          .map((s, idx) => `<div>${w.globals.seriesNames[idx]}: ${s[dataPointIndex]}</div>`)
          .join('')
        const full =
          dataPointIndex === 0 ||
          dataPointIndex === series[seriesIndex].length - 1 ||
          timestamp % (1000 * 60 * 60 * 24) === 0
        const tooltipTextStyle = tooltipTextColor ? `color: ${tooltipTextColor};` : ''
        return `
          <div style="padding: 8px; border-radius: 4px; background: #fff; box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15); ${tooltipTextStyle}">
            <div style="font-weight: bold; margin-bottom: 8px;">${labelFormatter(timestamp, full)}</div>
            ${seriesTooltip}
            <!-- <div style="margin-top: 8px; font-style: italic;">Extra Data: ${associatedData}</div> -->
          </div>
        `
      },
    },
    legend: { show: false },
  }
})
</script>
<template>
  <div class="bordered none h-full flex flex-col p-4">
    <div class="flex items-center gap-5">
      <Button
        v-for="measurement in measurements"
        :key="measurement"
        @click="() => setCurrentTrend(measurement)"
        :variant="selectedMetric === measurement ? undefined : 'outline'"
        class="border-border dark:border-gray-500"
      >
        {{
          measurementLabels?.[measurement] || defaultMeasurementLabels[measurement] || measurement
        }}
      </Button>
      <Switch v-model:checked="showDots" class="ml-auto"> Show Dots</Switch>
    </div>
    <div id="chart" class="grow pt-5">
      <div class="skeleton h-full" v-if="props.isLoading" />
      <apexchart
        type="line"
        :options="chartOptions"
        :series="selectedData || []"
        height="100%"
        :key="`chart-${selectedMetric}-${showDots}`"
        v-else
      />
    </div>
    <!-- <ul class="mt-5 flex gap-5">
      <li
        v-for="ref in selectedReferences"
        :key="ref?.label"
        class="inline-flex items-center gap-2"
      >
        <span class="h-5 w-5 rounded-full" :style="{ backgroundColor: ref?.color }" />
        <span class="text-xs">{{
          metricLabels?.[selectedMetric]?.[ref?.label || ''] || ref?.label
        }}</span>
      </li>
    </ul> -->
  </div>
</template>
