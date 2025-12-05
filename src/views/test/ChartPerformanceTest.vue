<script setup lang="ts">
import { ref, computed, onMounted, watch, nextTick, onUnmounted } from 'vue'
import { generateChartData, generateApexChartData } from './utils/generateChartData'
import { useDarkMode } from '@/composables/useDarkMode'
import { greenery, pear } from '@/config/colors'
import Switch from '@/components/ui/Switch/Switch.vue'
import Plotly from 'plotly.js-dist'
import type { Data } from 'plotly.js'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'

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

// Generate the dataset: 4320 points (3 days by minute), 10 traces total
// plateauNoise: 0.3 - small variations within plateaus
// maxSpread: 8 - keeps traces separated but following similar patterns
const allTracesData = ref(generateChartData(4320, 10, 0, 100, 0.3, 8))
// Convert allTracesData to ApexCharts format - use same data source as Plotly/ECharts
const allApexData = computed(() =>
  allTracesData.value.map((trace) => ({
    name: trace.name,
    data: trace.data.map((point) => [point.x.getTime(), point.y]),
  })),
)

// Show only 4 traces by default
const visibleTraces = ref<Set<number>>(new Set([0, 1, 2, 3]))
const showDots = ref(false)
const performanceMode = ref(true)

// Filter data to show only visible traces, sorted by index
const apexData = computed(() => {
  return Array.from(visibleTraces.value)
    .sort((a, b) => a - b)
    .map((index) => allApexData.value[index])
})

const toggleTrace = (index: number) => {
  if (visibleTraces.value.has(index)) {
    visibleTraces.value.delete(index)
  } else {
    visibleTraces.value.add(index)
  }
  // Create new Set to trigger reactivity
  visibleTraces.value = new Set(visibleTraces.value)
}

const regenerateData = () => {
  allTracesData.value = generateChartData(4320, 10, 0, 100, 0.3, 8)
}

// Chart library selection
const selectedLibrary = ref<'apexcharts' | 'plotly' | 'echarts'>('apexcharts')

// Label formatter similar to TrendChart
const formatLabel = (val: number, full?: boolean) => {
  const date = new Date(val)
  const hh = date.getHours().toString().padStart(2, '0')
  const nn = date.getMinutes().toString().padStart(2, '0')
  const midnight = hh === '00' && nn === '00'

  const dd = date.getDate().toString().padStart(2, '0')
  const mm = (date.getMonth() + 1).toString().padStart(2, '0')
  const yy = date.getFullYear().toString().slice(-2)

  return full || midnight ? `${mm}/${dd}/${yy} ${hh}:${nn}` : `${hh}:${nn}`
}

// Shared HTML tooltip template function
// This creates a consistent HTML structure for all chart libraries
const createTooltipHTML = (
  timestamp: number,
  seriesData: Array<{ name: string; value: number; color: string }>,
  fullTimestamp?: boolean,
) => {
  const timeLabel = formatLabel(timestamp, fullTimestamp)

  const seriesItems = seriesData
    .map(
      (item) =>
        `<div style="font-family: sans-serif; color: #333;"><span style="color: #333;">${item.name}:</span> <span style="color: ${item.color};">${item.value}</span></div>`,
    )
    .join('')

  return `
    <div style="padding: 12px; border-radius: 6px; background: rgba(255, 255, 255, 0.95); box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15); font-family: sans-serif;">
      <div style="font-weight: 600; margin-bottom: 6px; color: #333; font-size: 13px;">${timeLabel}</div>
      ${seriesItems}
    </div>
  `
}

// All available colors for traces
const allColors = [
  greenery,
  pear,
  '#0066CC',
  '#FF6B6B',
  '#4ECDC4',
  '#45B7D1',
  '#FFA07A',
  '#98D8C8',
  '#F7DC6F',
  '#BB8FCE',
]

// ApexCharts options matching TrendChart configuration
const apexChartOptions = computed(() => {
  const axisLabelColor = isDark.value ? '#ffffff' : undefined
  const gridBorderColor = isDark.value ? '#444444' : '#DDDDDD'
  const tooltipTextColor = isDark.value ? '#0f172a' : undefined

  // Filter colors to match visible traces
  const colors = Array.from(visibleTraces.value)
    .sort((a, b) => a - b)
    .map((index) => allColors[index])

  return {
    chart: {
      type: 'line',
      animations: {
        enabled: !performanceMode.value,
        easing: 'linear',
      },
      toolbar: {
        show: false,
      },
      zoom: {
        enabled: !performanceMode.value,
      },
      brush: {
        enabled: !performanceMode.value,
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
          return formatLabel(val, full)
        },
      },
    },
    yaxis: {
      decimalsInFloat: 0,
      min: 0,
      max: 100,
      labels: {
        style: {
          colors: axisLabelColor,
        },
        formatter: (val: number) => val?.toLocaleString(),
      },
    },
    stroke: {
      curve: 'straight',
      width: 3,
    },
    colors,
    grid: {
      borderColor: gridBorderColor,
    },
    markers: {
      size: showDots.value ? 3 : 0,
      strokeWidth: 0,
      hover: { sizeOffset: 2 },
    },
    tooltip: {
      enabled: true,
      shared: true,
      custom: function ({ series, seriesIndex, dataPointIndex, w }: ApexLabelFormatterCtx) {
        const timestamp = w.globals.seriesX[seriesIndex][dataPointIndex]
        const full =
          dataPointIndex === 0 ||
          dataPointIndex === series[seriesIndex].length - 1 ||
          timestamp % (1000 * 60 * 60 * 24) === 0

        // Get colors for each visible trace
        const visibleTraceIndices = Array.from(visibleTraces.value).sort((a, b) => a - b)
        const seriesData = series.map((s, idx) => {
          const traceIndex = visibleTraceIndices[idx]
          const traceColor = allColors[traceIndex] || '#000000'
          return {
            name: w.globals.seriesNames[idx],
            value: s[dataPointIndex],
            color: traceColor,
          }
        })

        // Use ApexCharts default tooltip with shared HTML template
        return createTooltipHTML(timestamp, seriesData, full)
      },
    },
    legend: { show: false },
  }
})

// Chart container refs
const plotlyContainerRef = ref<HTMLDivElement | null>(null)
const echartsContainerRef = ref<HTMLDivElement | null>(null)
let echartsInstance: echarts.ECharts | null = null

// Filter data for Plotly and ECharts (same as ApexCharts)
const plotlyData = computed(() => {
  return Array.from(visibleTraces.value)
    .sort((a, b) => a - b)
    .map((index) => {
      const trace = allTracesData.value[index]
      const traceColor = allColors[index]
      return {
        x: trace.data.map((point) => point.x),
        y: trace.data.map((point) => point.y),
        name: trace.name,
        type: 'scatter',
        mode: showDots.value ? ('lines+markers' as const) : ('lines' as const),
        line: {
          color: traceColor,
          width: 3,
          shape: 'linear', // straight line
        },
        marker: {
          size: showDots.value ? 3 : 0,
        },
        hovertemplate: `<span style="color: ${traceColor};">${trace.name}</span>: <span style="color: ${traceColor};">%{y:.2f}</span><extra></extra>`,
        hoverinfo: 'skip' as const, // Use unified hover mode instead
      }
    }) as Data[]
})

const echartsData = computed(() => {
  return Array.from(visibleTraces.value)
    .sort((a, b) => a - b)
    .map((index) => {
      const trace = allTracesData.value[index]
      return {
        name: trace.name,
        type: 'line',
        data: trace.data.map((point) => [point.x.getTime(), point.y]),
        lineStyle: {
          color: allColors[index],
          width: 3,
        },
        symbol: showDots.value ? 'circle' : 'none',
        symbolSize: showDots.value ? 3 : 0,
        smooth: false, // straight lines
        animation: !performanceMode.value,
      }
    })
})

// Plotly layout configuration
const plotlyLayout = computed(() => {
  const axisLabelColor = isDark.value ? '#ffffff' : '#545454'
  const gridBorderColor = isDark.value ? '#444444' : '#DDDDDD'
  const bgColor = isDark.value ? '#353331' : '#ffffff'

  return {
    margin: { t: 10, b: 40, l: 50, r: 10 },
    showlegend: false,
    plot_bgcolor: bgColor,
    paper_bgcolor: bgColor,
    font: {
      color: axisLabelColor,
      family: 'sans-serif',
      size: 12,
    },
    xaxis: {
      type: 'date',
      tickformat: '%H:%M',
      tickangle: 0,
      automargin: true,
      tickcolor: gridBorderColor, // Match grid line color
      showgrid: false, // No vertical grid lines
      linecolor: gridBorderColor, // Match horizontal grid line color
      fixedrange: performanceMode.value,
      tickmode: 'linear',
      dtick: 3600000 * 6, // Show ticks every 6 hours (more values)
      nticks: undefined, // Let Plotly determine number of ticks
      tickfont: {
        color: axisLabelColor,
        size: 12,
        family: 'sans-serif',
      },
    },
    yaxis: {
      fixedrange: performanceMode.value,
      range: [0, 100],
      tickmode: 'linear',
      dtick: 10, // Match ApexCharts: 0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100 (10 steps)
      tickformat: ',d',
      tickcolor: gridBorderColor, // Match grid line color
      gridcolor: gridBorderColor,
      showline: false,
      tickfont: {
        color: axisLabelColor,
        size: 12,
        family: 'sans-serif',
      },
    },
    transition: {
      duration: performanceMode.value ? 0 : 750,
      easing: 'linear',
    },
    hovermode: 'x unified' as const, // Keep hover mode for events, but hide tooltip
    hoverlabel: {
      bgcolor: 'rgba(255, 255, 255, 0.95)',
      bordercolor: 'transparent',
      font: {
        family: 'sans-serif',
        size: 12,
        color: '#333',
      },
      namelength: -1,
      padding: 12,
      align: 'left',
      split: false, // Don't split into separate boxes
    },
  }
})

// ECharts option configuration
const echartsOption = computed((): EChartsOption => {
  const axisLabelColor = isDark.value ? '#ffffff' : '#545454'
  const gridBorderColor = isDark.value ? '#444444' : '#DDDDDD'
  const bgColor = isDark.value ? '#353331' : '#ffffff'

  return {
    backgroundColor: bgColor,
    animation: !performanceMode.value,
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'line',
      },
      backgroundColor: 'rgba(255, 255, 255, 0.95)',
      borderColor: 'rgba(0, 0, 0, 0.1)',
      borderWidth: 1,
      textStyle: {
        color: '#333',
        fontFamily: 'sans-serif',
        fontSize: 12,
      },
      formatter: (params: any) => {
        if (!Array.isArray(params) || !params.length) return ''
        const firstParam = params[0]
        if (!firstParam.value || !Array.isArray(firstParam.value)) return ''
        const timestamp = firstParam.value[0]
        const date = new Date(timestamp)
        const full =
          firstParam.dataIndex === 0 ||
          firstParam.dataIndex === (firstParam.series?.data?.length || 0) - 1 ||
          (date.getHours() === 0 && date.getMinutes() === 0)

        // Get colors for each series
        const visibleTraceIndices = Array.from(visibleTraces.value).sort((a, b) => a - b)
        const seriesData = params.map((p: any, idx: number) => {
          const value = Array.isArray(p.value) ? p.value[1] : p.value
          const traceIndex = visibleTraceIndices[idx] ?? 0
          const traceColor = allColors[traceIndex] || '#000000'
          return {
            name: p.seriesName || '',
            value: value,
            color: traceColor,
          }
        })

        // Use shared HTML template
        return createTooltipHTML(timestamp, seriesData, full)
      },
    },
    grid: {
      left: '50px',
      right: '10px',
      top: '10px',
      bottom: '40px',
      containLabel: false,
    },
    xAxis: {
      type: 'time',
      boundaryGap: false,
      axisLabel: {
        color: axisLabelColor,
        formatter: (value: number) => {
          const date = new Date(value)
          return formatLabel(value, false)
        },
        fontSize: 12,
        fontFamily: 'sans-serif',
      },
      axisLine: {
        show: true,
        lineStyle: {
          color: gridBorderColor, // Match horizontal grid line color
        },
      },
      splitLine: {
        show: false, // No vertical grid lines
      },
      // Show more ticks (every 6 hours)
      minInterval: 3600000 * 6, // 6 hours in milliseconds
    },
    yAxis: {
      type: 'value',
      min: 0,
      max: 100,
      splitNumber: 10, // Match ApexCharts: 10 steps (0, 10, 20, ..., 100)
      axisLabel: {
        color: axisLabelColor,
        formatter: (value: number) => value.toLocaleString(),
        fontSize: 12,
        fontFamily: 'sans-serif',
      },
      axisLine: {
        show: false, // No Y-axis line
      },
      splitLine: {
        show: true,
        lineStyle: {
          color: gridBorderColor,
        },
      },
    },
    series: echartsData.value,
  }
})

// Render Plotly chart
const renderPlotly = async () => {
  await nextTick()
  if (!plotlyContainerRef.value || plotlyData.value.length === 0) return

  // Prepare data with custom hovertext for unified mode
  const tracesWithHovertext = plotlyData.value.map((trace, idx) => {
    const traceIndex = Array.from(visibleTraces.value).sort((a, b) => a - b)[idx]
    const traceColor = allColors[traceIndex]
    const traceData = trace as { x: Date[]; y: number[]; name: string }
    return {
      ...trace,
      hovertext: traceData.y.map((y) => {
        return `<span style="color: ${traceColor};">${traceData.name}</span>: <span style="color: ${traceColor};">${y.toFixed(2)}</span>`
      }),
    }
  })

  Plotly.react(plotlyContainerRef.value, tracesWithHovertext, plotlyLayout.value, {
    responsive: true,
    displayModeBar: false,
    displaylogo: false,
    showTips: false,
  })
}

// Render ECharts chart
const renderECharts = async () => {
  await nextTick()
  if (!echartsContainerRef.value || echartsData.value.length === 0) return

  // Check if instance exists and is still valid
  if (echartsInstance) {
    // Check if the instance is still connected to the DOM
    const isDisposed = echartsInstance.isDisposed()
    if (isDisposed || echartsInstance.getDom() !== echartsContainerRef.value) {
      // Dispose old instance if it's invalid
      if (!isDisposed) {
        echartsInstance.dispose()
      }
      echartsInstance = null
    }
  }

  // Initialize if needed
  if (!echartsInstance) {
    echartsInstance = echarts.init(echartsContainerRef.value)
  }

  echartsInstance.setOption(echartsOption.value, {
    notMerge: true,
    lazyUpdate: performanceMode.value,
  })

  // Ensure chart is resized to fit container
  echartsInstance.resize()
}

// Watch for library changes and re-render
watch(
  selectedLibrary,
  async (newLibrary) => {
    await nextTick()
    // Wait a bit more for DOM to be ready when switching tabs
    await nextTick()
    if (newLibrary === 'plotly') {
      renderPlotly()
    } else if (newLibrary === 'echarts') {
      renderECharts()
    }
  },
  { immediate: true },
)

// Watch for data/option changes and re-render current chart
watch([visibleTraces, showDots, performanceMode, allTracesData, isDark], async () => {
  await nextTick()
  if (selectedLibrary.value === 'plotly') {
    renderPlotly()
  } else if (selectedLibrary.value === 'echarts') {
    renderECharts()
  }
})

// Handle resize
const handleResize = () => {
  if (selectedLibrary.value === 'plotly' && plotlyContainerRef.value) {
    Plotly.Plots.resize(plotlyContainerRef.value as unknown as Plotly.PlotlyHTMLElement)
  } else if (selectedLibrary.value === 'echarts' && echartsInstance) {
    echartsInstance.resize()
  }
}

onMounted(() => {
  console.log('Chart Performance Test - Dataset generated:')
  console.log(`- Points per trace: ${allTracesData.value[0]?.data.length || 0}`)
  console.log(`- Number of traces: ${allTracesData.value.length}`)
  console.log(
    `- Total data points: ${allTracesData.value.reduce((sum, trace) => sum + trace.data.length, 0)}`,
  )

  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  if (echartsInstance) {
    echartsInstance.dispose()
    echartsInstance = null
  }
})
</script>

<template>
  <div class="flex h-full w-full flex-col gap-4 p-6">
    <div class="flex items-center justify-between">
      <div>
        <h2 class="text-2xl font-semibold">Chart Performance Test</h2>
        <p class="text-sm text-gray-600 dark:text-gray-400 mt-1">
          Dataset: 4320 points × {{ visibleTraces.size }} visible traces ({{ allTracesData.length }}
          total available)
        </p>
      </div>
      <div class="flex gap-2">
        <button
          @click="regenerateData"
          class="px-4 py-2 rounded-md bg-clover text-white hover:bg-clover/90 dark:bg-eos-greenery dark:hover:bg-eos-greenery/90 transition-colors"
        >
          Regenerate Data
        </button>
      </div>
    </div>

    <!-- Library Selection -->
    <div class="flex gap-2 border-b border-gray-200 dark:border-gray-800 pb-2">
      <button
        @click="selectedLibrary = 'apexcharts'"
        :class="[
          'px-4 py-2 text-sm font-medium transition-colors border-b-2 -mb-[2px]',
          selectedLibrary === 'apexcharts'
            ? 'border-clover text-clover dark:border-eos-greenery dark:text-eos-greenery'
            : 'border-transparent text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100',
        ]"
      >
        ApexCharts
      </button>
      <button
        @click="selectedLibrary = 'plotly'"
        :class="[
          'px-4 py-2 text-sm font-medium transition-colors border-b-2 -mb-[2px]',
          selectedLibrary === 'plotly'
            ? 'border-clover text-clover dark:border-eos-greenery dark:text-eos-greenery'
            : 'border-transparent text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100',
        ]"
      >
        Plotly
      </button>
      <button
        @click="selectedLibrary = 'echarts'"
        :class="[
          'px-4 py-2 text-sm font-medium transition-colors border-b-2 -mb-[2px]',
          selectedLibrary === 'echarts'
            ? 'border-clover text-clover dark:border-eos-greenery dark:text-eos-greenery'
            : 'border-transparent text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100',
        ]"
      >
        ECharts
      </button>
    </div>

    <!-- Chart Container -->
    <div class="bordered none h-full flex flex-col p-4">
      <!-- Controls -->
      <div class="flex items-center gap-5 mb-4">
        <!-- Trace Overlays -->
        <div class="flex items-center gap-2 flex-wrap">
          <span class="text-sm text-gray-600 dark:text-gray-400 mr-2">Traces:</span>
          <button
            v-for="(trace, index) in allTracesData"
            :key="index"
            @click="toggleTrace(index)"
            :class="[
              'px-3 py-1 text-xs rounded-md transition-colors',
              visibleTraces.has(index)
                ? 'bg-clover text-white dark:bg-eos-greenery'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600',
            ]"
          >
            {{ trace.name }}
          </button>
        </div>
        <div class="ml-auto flex items-center gap-4">
          <Switch v-model:checked="showDots"> Show Dots</Switch>
          <Switch v-model:checked="performanceMode"> Performance Mode</Switch>
        </div>
      </div>

      <!-- Chart -->
      <div class="grow pt-5">
        <!-- ApexCharts -->
        <div v-if="selectedLibrary === 'apexcharts'" class="h-full">
          <apexchart
            type="line"
            height="100%"
            :options="apexChartOptions"
            :series="apexData"
            :key="`chart-${selectedLibrary}-${showDots}-${performanceMode}-${Array.from(visibleTraces).join('-')}`"
          />
        </div>

        <!-- Plotly -->
        <div v-if="selectedLibrary === 'plotly'" class="h-full w-full">
          <div ref="plotlyContainerRef" class="h-full w-full" />
        </div>

        <!-- ECharts -->
        <div v-if="selectedLibrary === 'echarts'" class="h-full w-full">
          <div ref="echartsContainerRef" class="h-full w-full" />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* ApexCharts tooltip styling */
:deep(.apexcharts-tooltip) {
  background-color: rgba(255, 255, 255, 0.95) !important;
  border: none !important;
  border-radius: 6px !important;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15) !important;
  font-family: sans-serif !important;
  z-index: 1000 !important;
}

:deep(.apexcharts-tooltip.apexcharts-theme-light) {
  background-color: rgba(255, 255, 255, 0.95) !important;
}

/* Custom Plotly tooltip styling */
:deep(.js-plotly-plot .hoverlayer) {
  pointer-events: none;
}

:deep(.js-plotly-plot .hovertext) {
  background-color: rgba(255, 255, 255, 0.95) !important;
  border: none !important;
  border-radius: 6px !important;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15) !important;
  font-family: sans-serif !important;
  padding: 12px !important;
  font-size: 12px !important;
  color: #333 !important;
}

/* Remove the colored line/marker before trace labels */
:deep(.js-plotly-plot .hovertext .name::before),
:deep(.js-plotly-plot .hovertext > span:first-child::before) {
  display: none !important;
}

/* Make the time (first line) bold */
:deep(.js-plotly-plot .hovertext > div:first-child),
:deep(.js-plotly-plot .hovertext > span:first-child) {
  font-weight: 600 !important;
  margin-bottom: 6px !important;
  display: block !important;
}

/* ECharts tooltip styling */
:deep(.echarts-tooltip) {
  background-color: rgba(255, 255, 255, 0.95) !important;
  border: none !important;
  border-radius: 6px !important;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15) !important;
  font-family: sans-serif !important;
}
</style>
