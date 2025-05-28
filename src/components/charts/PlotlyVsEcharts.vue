<script setup lang="ts">
import { shallowRef, computed, nextTick, watch, type ComputedRef } from 'vue'
import * as echarts from 'echarts'
import Plotly from 'plotly.js-dist'
import type { Data } from 'plotly.js'
import type { EChartsOption } from 'echarts'

const showECharts = shallowRef(true)
const chartRef = shallowRef<HTMLDivElement | null>(null)
const plotlyRef = shallowRef<HTMLDivElement | null>(null)

// Simulate data: 29 series, hourly over 6,000 hours
const hours = [...Array(100).keys()].map((i) => new Date(Date.now() + i * 3600000))
const data: Array<{ name: string; values: [number, number | null][] }> = Array.from(
  { length: 29 },
  (_, i) => ({
    name: `Element ${i + 1}`,
    values: hours.flatMap((h) =>
      Math.random() < 0.4
        ? [] // simulate missing point
        : [[h.getTime(), Math.random() < 0.1 ? null : Math.random() * 100]],
    ),
  }),
)

const echartsOption = computed(() => {
  const validSeries = data
    .filter((d) => d?.name && Array.isArray(d.values))
    .map((d) => {
      return {
        name: d.name,
        type: 'line',
        data: d.values,
        showSymbol: true,
        symbolSize: 6,
        smooth: false,
        animation: false,
        connectNulls: false,
      }
    })

  return {
    tooltip: {
      tooltip: {
        trigger: 'axis',
        triggerOn: 'mousemove',
        axisPointer: {
          type: 'none',
        },
        formatter: (params: echarts.DefaultLabelFormatterCallbackParams[]) => {
          if (!Array.isArray(params) || !params.length) return 'No data'
          const p = params[0]
          if (!p.data || !Array.isArray(p.data)) return 'No data'
          const timestamp =
            typeof p.data[0] === 'number' ? p.data[0] : Date.parse(String(p.data[0]))
          const value = typeof p.data[1] === 'number' ? p.data[1].toFixed(2) : 'NaN'
          return `${p.marker} ${p.seriesName}<br/>${new Date(timestamp).toLocaleString()}: ${value}`
        },
        confine: true,
        extraCssText: 'white-space:pre-wrap;',
      },
    },
    emphasis: {
      // focus: 'series',
      // itemStyle: { borderWidth: 2 },
      disabled: true,
    },
    legend: {
      type: 'scroll',
      data: validSeries.map((s) => s.name),
    },
    xAxis: { type: 'time' },
    yAxis: { type: 'value', scale: true },
    series: validSeries,
    dataZoom: [
      {
        type: 'inside',
        throttle: 50,
        zoomLock: false,
        xAxisIndex: 0,
      },
      {
        type: 'slider',
        show: true,
        xAxisIndex: 0,
      },
    ],
  }
}) as ComputedRef<EChartsOption>

const renderECharts = () => {
  if (!chartRef.value) return
  const chartInstance = echarts.getInstanceByDom(chartRef.value) || echarts.init(chartRef.value)
  const option = echartsOption.value
  chartInstance.setOption(option, { notMerge: true, lazyUpdate: true })
}

const renderPlotly = async () => {
  await nextTick()
  if (!plotlyRef.value) return
  const traces = data.map((d) => {
    const cleaned = d.values.filter(
      (v) =>
        Array.isArray(v) &&
        v.length === 2 &&
        typeof v[0] === 'number' &&
        typeof v[1] === 'number' &&
        !isNaN(v[1]),
    )
    return {
      x: cleaned.map((v) => new Date(v[0])),
      y: cleaned.map((v) => v[1]),
      type: 'scatter',
      mode: 'lines',
      name: d.name,
    }
  }) as Data[]

  Plotly.react(
    plotlyRef.value,
    traces,
    {
      margin: { t: 30 },
      legend: { orientation: 'h' },
      xaxis: { type: 'date' },
      yaxis: { fixedrange: false },
      transition: { duration: 0, easing: 'linear' },
    },
    { responsive: true },
  )
}

watch(
  showECharts,
  async (isECharts) => {
    await nextTick()
    if (isECharts) {
      renderECharts()
    } else {
      await nextTick() // double-tick to be safe
      renderPlotly()
    }
  },
  { immediate: true },
)
</script>

<template>
  <div class="h-full flex flex-col gap-4 overflow-hidden">
    <div class="flex justify-center gap-2">
      <button @click="showECharts = true" class="border rounded bg-green-200 px-4 py-2">
        ECharts
      </button>
      <button @click="showECharts = false" class="border rounded bg-blue-200 px-4 py-2">
        Plotly
      </button>
    </div>
    <div v-show="showECharts" ref="chartRef" class="h-full w-full" />
    <div v-if="!showECharts" :key="'plotly'" ref="plotlyRef" class="h-full w-full" />
  </div>
</template>

<style scoped>
button.active {
  background-color: #4ade80;
}
</style>
