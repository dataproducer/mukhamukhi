<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { trendMetrics, useStringDetailedTrends } from '@/api'
import { greenery, forest, pear } from '@/config/colors'
import type ApexCharts from 'apexcharts'
import { useRoute } from 'vue-router'
import { useLabelFormatter } from '@/components/charts/TrendChart/useLabelFormatter'

import type { TrendGroupData } from '@/api/trends/types'
import { useSwitchView } from '@/features/switch-view'

import { useTrendStore, type Group, type Metric, type Trend } from '@/features/trends/useTrendStore'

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

const { view } = useSwitchView()
const apexChart = ref<{ chart: ApexCharts } | null>(null)

const route = useRoute()
const stringId = computed(() => Number(route.params.stringId))

const { trends, isLoading } = useStringDetailedTrends(stringId)

const trendStore = useTrendStore()

const metrics = computed((): Metric[] => (trendMetrics[trendStore.selectedTrend] as Metric[]) || [])

const groups = computed<Group[]>(() =>
  trends.value.map((s) => ({ label: s.groupName, id: s.groupId })),
)

const chartTrends: Trend[] = ['temp', 'soc', 'voltage', 'current', 'power']
trendStore.setTrends(chartTrends)
trendStore.setMetrics(metrics.value)
trendStore.setGroups(groups.value)

trendStore.setCurrentTrend('temp')
trendStore.selectedGroups = [0]
watch(
  [groups, metrics],
  () => {
    const filteredMetrics = metrics.value.filter(
      () => true, //metric !== 'sum_power' && metric !== 'avg_current',
    )

    trendStore.setGroups(groups.value)
    trendStore.setMetrics(filteredMetrics)
    trendStore.selectedGroups = [0]
  },
  { deep: true },
)

const colors = [greenery, forest, pear]

const labelFormatter = useLabelFormatter()

// chart options
const extraData = ref<Record<number, string>>({})
const chartOptions = computed(() => ({
  chart: {
    type: 'line',
    animations: {
      easing: 'linear',
      enabled: false,
      animateGradually: {
        enabled: false,
      },
      dynamicAnimation: {
        enabled: false,
        speed: 300,
      },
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
      formatter: (val: number, timestamp: number, ctx: ApexLabelFormatterCtx) => {
        const full = ctx.i === 0
        return labelFormatter(val, full)
      },
    },
  },
  yaxis: {
    decimalsInFloat: 0, // Remove decimals
    labels: {
      formatter: (val: number) => val?.toLocaleString(), // Add commas for thousands
    },
  },
  stroke: {
    curve: 'straight',
    width: 2,
  },
  colors: colors.filter((_, idx) => trendStore.selectedMetrics.includes(metrics.value[idx])),
  markers: {
    size: 3,
    strokeWidth: 0,
    hover: { sizeOffset: 2 },
  },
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
        .filter((s) => s[dataPointIndex] !== null && s[dataPointIndex] !== undefined)
        .map(
          (s, idx) =>
            `<div>${w.globals.seriesNames[idx].split('_').join(' ')}: ${s[dataPointIndex]}</div>`,
        )
        .join('')

      const full =
        dataPointIndex === 0 ||
        dataPointIndex === series[seriesIndex].length - 1 ||
        timestamp % (1000 * 60 * 60 * 24) === 0
      return `
        <div style="padding: 8px; border-radius: 4px; background: #fff; box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);">
          <div style="font-weight: bold; margin-bottom: 8px;">${labelFormatter(timestamp, full)}</div>
          ${seriesTooltip}
          <!-- <div style="margin-top: 8px; font-style: italic;">Extra Data: ${associatedData}</div> -->
        </div>
      `
    },
  },
  legend: { show: false },
}))

const plottyToApex = (plottyData: TrendGroupData[], metrics: Metric[]) => {
  const result: {
    name: string
    group: string
    group_id: number
    metric: Metric
    data: { x: string | undefined; y: number | undefined }[]
  }[] = []

  plottyData.forEach((group) => {
    metrics.forEach((metric) => {
      result.push({
        name: `${group.groupName}_${metric}`,
        group: group.groupName,
        group_id: group.groupId,
        metric,
        data: group.values.map((entry) => ({
          x: entry.date,
          y: entry[metric],
        })),
      })
    })
  })

  return result
}
const apexSeries = computed(() =>
  plottyToApex(trends.value, (trendMetrics[trendStore.selectedTrend] as Metric[]) || []),
)
const selectedApexSeries = computed(() => {
  return apexSeries.value.filter((series) => {
    return (
      trendStore.selectedMetrics.includes(series.metric) &&
      trendStore.selectedGroups.includes(series.group_id)
    )
  })
})
</script>
<template>
  <!-- {{ apexSeries }} -->
  <div id="chart" class="h-full pt-5" v-if="view === 'trend'">
    <div class="skeleton h-full" v-if="isLoading" />
    <div v-else class="h-full flex flex-col">
      <div class="flex-grow">
        <apexchart
          type="line"
          :options="chartOptions"
          :series="selectedApexSeries || []"
          height="100%"
          ref="apexChart"
        />
      </div>
      <div class="h-5 flex gap-5">
        <div
          v-for="(metric, ndx) in trendStore.metrics"
          :key="metric"
          class="flex items-center gap-2"
        >
          <div
            class="aspect-square h-5 rounded-full"
            :style="{ backgroundColor: colors[ndx] }"
          ></div>
          <div class="text-nowrap text-xs">{{ metric.replace('_', ' ') }}</div>
        </div>
      </div>
    </div>
  </div>

  <MultiTrendChart
    :series="trends"
    :metrics="metrics"
    :trend="'Temp'"
    :unit="'ºC'"
    :isLoading="isLoading"
    :trends="['temp', 'soc', 'dischargeDuration', 'dischargeRuntime', 'energyDischarged']"
    v-if="view === 'multi-trend'"
  />
</template>
