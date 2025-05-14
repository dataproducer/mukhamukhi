<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { trendMetrics, useStringDetailedTrends } from '@/api'
import { greenery } from '@/config/colors'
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

const labelFormatter = useLabelFormatter()

const groupPalette = [
  '#771d1d',
  '#9b1c1c',
  '#c81e1e',
  '#e02424',
  '#f05252',
  '#f98080',
  '#f8b4b4',
  '#233876',
  '#1e429f',
  '#1a56db',
  '#1c64f2',
  '#3f83f8',
  '#76a9fa',
  '#a4cafe',
  '#014451',
  '#05505c',
  '#036672',
  '#047481',
  '#0694a2',
  '#16bdca',
  '#7edce2',
  '#633112',
  '#723b13',
  '#8e4b10',
  '#9f580a',
  '#c27803',
  '#e3a008',
  '#faca15',
]

const groupColorMap = computed(() => {
  const map: Record<number, string> = {}
  let colorIndex = 0
  groups.value.forEach((group) => {
    map[group.id] = group.id === 0 ? greenery : groupPalette[colorIndex++ % groupPalette.length]
  })
  return map
})

const metricStrokeMap: Record<string, number> = {
  sum_voltage: 0,
  sum_power: 0,
  avg_temp: 0,
  min_temp: 4,
  max_temp: 2,
  avg_soc: 0,
  min_soc: 4,
  max_soc: 2,
}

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
  colors: selectedApexSeries.value.map((s) => s.color),
  stroke: {
    curve: 'straight',
    width: 2,
    dashArray: selectedApexSeries.value.map((s) => s.dashArray),
  },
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

const plottyToApex = (
  plottyData: TrendGroupData[],
  metrics: Metric[],
  groupColorMap: Record<number, string>,
  metricStrokeMap: Record<Metric, number>,
) => {
  return plottyData.flatMap((group) =>
    metrics.map((metric) => ({
      name: `${group.groupName}_${metric}`,
      group: group.groupName,
      group_id: group.groupId,
      metric,
      color: groupColorMap[group.groupId],
      dashArray: metricStrokeMap[metric] ?? 0,
      data: group.values.map((entry) => ({
        x: entry.date,
        y: entry[metric as keyof typeof entry],
      })),
    })),
  )
}
const apexSeries = computed(() =>
  plottyToApex(trends.value, metrics.value, groupColorMap.value, metricStrokeMap),
)
const selectedApexSeries = computed(() => {
  return apexSeries.value.filter((series) => {
    return (
      trendStore.selectedMetrics.includes(series.metric) &&
      trendStore.selectedGroups.includes(series.group_id)
    )
  })
})

const allGroupsSelected = computed(
  () => trendStore.selectedGroups.length === trendStore.groups.length,
)
const toggleAllGroups = () => {
  if (allGroupsSelected.value) {
    trendStore.clearSelectedGroups()
  } else {
    trendStore.setSelectedGroups(trendStore.groups.map((g) => g.id))
  }
}

const metricPriority = ['max', 'avg', 'min']

const sortedMetrics = computed(() =>
  [...metrics.value].sort((a, b) => {
    const getPrefix = (m: string) => metricPriority.findIndex((p) => m.startsWith(p))
    return getPrefix(a) - getPrefix(b)
  }),
)
</script>
<template>
  <!-- {{ apexSeries }} -->
  <div id="chart" class="min-h-0 flex-grow overflow-hidden pt-5" v-if="view === 'trend'">
    <div class="skeleton h-full" v-if="isLoading" />
    <div v-else class="h-full flex">
      <div class="h-full flex-grow">
        <apexchart
          type="line"
          :options="chartOptions"
          :series="selectedApexSeries || []"
          height="100%"
          ref="apexChart"
        />
      </div>
      <div class="h-full max-h-full flex flex-col gap-4 overflow-hidden">
        <ul class="flex flex-col px-2">
          <li v-for="metric in sortedMetrics" :key="metric" class="">
            <Checkbox :value="metric" v-model="trendStore.selectedMetrics" class="w-full">
              <div class="w-full flex items-center justify-between gap-2">
                <div>{{ metric.split('_')[0] }}</div>
                <div
                  class="h-0 w-10 border border-eos-greenery"
                  :class="{
                    'border-dashed': metricStrokeMap[metric] === 4,
                    'border-dotted': metricStrokeMap[metric] === 2,
                    'border-solid': !metricStrokeMap[metric],
                  }"
                ></div>
              </div>
            </Checkbox>
          </li>
        </ul>
        <ul class="flex flex-grow flex-col overflow-auto px-2">
          <li class="mb-2 border-b px-4 pb-2">
            <Checkbox @change="toggleAllGroups" v-model="allGroupsSelected">
              <span>All</span>
            </Checkbox>
          </li>

          <li v-for="group in groups" :key="group.id" class="flex items-center gap-2">
            <Checkbox
              :value="group.id"
              v-model="trendStore.selectedGroups"
              class="w-full"
              :bgColor="groupColorMap[group.id]"
            >
              <!-- <input type="checkbox" v-model="trendStore.selectedMetrics" :value="metric" /> -->
              <span :style="{ color: groupColorMap[group.id] }">{{
                group.label === 'All' ? 'Sum' : group.label
              }}</span>
            </Checkbox>
          </li>
        </ul>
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
