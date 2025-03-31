<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { trendMetrics, useStringDetailedTrends } from '@/api'
import { greenery, forest, pear } from '@/config/colors'
import type ApexCharts from 'apexcharts'
import { useRoute } from 'vue-router'

import type { TrendGroupData } from '@/api/trends/types'
import { useSwitchView } from '@/features/switch-view'

import { useTrendStore, type Group, type Metric, type Trend } from '@/features/trends/useTrendStore'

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

const chartTrends: Trend[] = ['temp', 'soc', 'voltage']
trendStore.setTrends(chartTrends)
trendStore.setMetrics(metrics.value)
trendStore.setGroups(groups.value)

watch(
  [groups, metrics],
  () => {
    trendStore.setGroups(groups.value)
    trendStore.setMetrics(metrics.value)
  },
  { deep: true },
)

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
      datetimeFormatter: {
        second: 'MM/dd', // Display hours, minutes, and seconds for second-level granularity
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
    curve: 'smooth',
  },
  colors: [greenery, forest, pear].filter((_, idx) =>
    trendStore.selectedMetrics.includes(metrics.value[idx]),
  ),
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
            `<div>${w.globals.seriesNames[idx].replace('_', ' ')}: ${s[dataPointIndex]}</div>`,
        )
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
// watch(
//   [() => trendStore.selectedGroups, () => trendStore.selectedMetrics],
//   () => {
//     for (const series of apexSeries.value) {
//       const isVisible =
//         trendStore.selectedMetrics.includes(series.metric) &&
//         trendStore.selectedGroups.includes(series.group_id)
//       const name = `${series.group}_${series.metric}`
//       console.log(apexChart.value, apexChart.value?.chart, name, isVisible)
//       apexChart.value?.chart?.[isVisible ? 'showSeries' : 'hideSeries'](name)
//     }
//   },
//   { deep: true },
// )
</script>
<template>
  <!-- {{ apexSeries }} -->

  <div id="chart" class="h-full pt-5" v-if="view === 'trend'">
    <div class="skeleton h-full" v-if="isLoading" />
    <apexchart
      type="line"
      :options="chartOptions"
      :series="selectedApexSeries || []"
      height="100%"
      ref="apexChart"
      v-else
    />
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
