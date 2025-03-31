<script setup lang="ts">
import { onMounted, watch, computed, type Ref } from 'vue'
import Plotly from 'plotly.js-dist'
import type { TrendGroupData, TrendDataPoint } from '@/api/trends/types'
import { useDateRange } from '@/features/date-range/useDateRange'
import {
  useTrendStore,
  type Group,
  type Metric,
  type Trend,
  trendLabels,
} from '@/features/trends/useTrendStore'
import { greenery, forest, pear } from '@/config/colors'

const dateRange = useDateRange()

const props = withDefaults(
  defineProps<{
    series?: TrendGroupData[]
    metrics?: Metric[]
    trends: Trend[]
    unit?: string
    isLoading?: boolean
  }>(),
  {
    series: () => [],
    metrics: () => [],
    unit: 'kWh',
  },
)

const trendStore = useTrendStore()

const groups = computed<Group[]>(() =>
  props.series.map((s) => ({ label: s.groupName, id: s.groupId })),
)
// watch(groups, () => {
//   initGroupsAndMetrics(groups.value, props.metrics, props.trends)
// })

// 🔁 Saved camera state
let savedCamera: Partial<Plotly.Camera> | undefined = undefined

const getTraces = (data: TrendGroupData[]) => {
  if (!data) return []
  const traces = []
  for (const metric of props.metrics) {
    for (const group of data) {
      const isVisible =
        trendStore.selectedMetrics.includes(metric) &&
        trendStore.selectedGroups.includes(group.groupId)

      traces.push({
        type: 'scatter3d',
        mode: 'lines',
        name: `${group.groupName} - ${metric}`,
        x: group.values.map((v) => v.date),
        y: Array(group.values.length).fill(group.groupName),
        z: group.values.map((v) => v[metric as keyof TrendDataPoint]),
        line: {
          width: 4,
          color: metric.includes('avg') ? greenery : metric.includes('min') ? forest : pear,
        },
        opacity: isVisible ? 1 : 0.001,
        showlegend: true,
      })
    }
  }
  return traces as Partial<Plotly.PlotData>[]
}

const layout: Ref<Partial<Plotly.Layout>> = computed(() => ({
  margin: { l: 0, r: 0, b: 0, t: -20 },
  scene: {
    xaxis: {
      title: { text: '' },
      dtick: 1000 * 60 * 60 * (dateRange.intervalValue.value === 1 ? 1 : 24),
    },
    yaxis: {
      title: { text: '' },
      range: groups.value,
    },
    zaxis: { title: { text: `${trendLabels[trendStore.selectedTrend] || 'Value'}` } },
    camera: savedCamera ?? {
      eye: { x: 1.5, y: -1.5, z: 1.5 },
    },
    aspectratio: { x: 2, y: 1, z: 1 },
  },
  legend: { orientation: 'h' },
  showlegend: false,
}))

const plotChart = () => {
  Plotly.newPlot('plotly-container', getTraces(props.series), layout.value, {
    displayModeBar: false,
  }).then(() => {
    const el = document.getElementById('plotly-container') as Plotly.PlotlyHTMLElement
    if (el) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      el.on('plotly_relayout', (eventData: any) => {
        if (eventData['scene.camera']) {
          savedCamera = eventData['scene.camera']
        }
      })
    }
  })
}

onMounted(() => {
  plotChart()
})

watch(
  [() => trendStore.selectedMetrics, () => trendStore.selectedGroups],
  () => {
    plotChart()
  },
  { deep: true },
)

watch(
  () => props.series,
  () => {
    plotChart()
  },
)
</script>
<template>
  <!-- {{ series }} -->
  <div id="plotly-container" class="h-full w-full"></div>
</template>
