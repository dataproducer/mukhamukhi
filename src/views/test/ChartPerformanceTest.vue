<script setup lang="ts">
import { ref, computed, onMounted, watch, nextTick, onUnmounted } from 'vue'
import { generateChartData } from './utils/generateChartData'
import { useDarkMode } from '@/composables/useDarkMode'
import { greenery, pear } from '@/config/colors'
import Switch from '@/components/ui/Switch/Switch.vue'
import Plotly from 'plotly.js-dist'
import type { Data, Layout } from 'plotly.js'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import { getHourlyDataByMinute, getSingleValue } from '@/services/mockServices'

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

// Generate the dataset: 4320 points (3 days by minute), 28 traces total
// plateauNoise: 0.3 - small variations within plateaus
// maxSpread: 8 - keeps traces separated but following similar patterns
const allTracesData = ref(generateChartData(4320, 28, 0, 100, 0.3, 8))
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
  allTracesData.value = generateChartData(4320, 28, 0, 100, 0.3, 8)
}

// Chart library selection
const selectedLibrary = ref<'apexcharts' | 'plotly' | 'echarts' | 'echarts-realtime'>('apexcharts')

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

// Label formatter for real-time data (includes seconds)
const formatLabelWithSeconds = (val: number, full?: boolean) => {
  const date = new Date(val)
  const hh = date.getHours().toString().padStart(2, '0')
  const nn = date.getMinutes().toString().padStart(2, '0')
  const ss = date.getSeconds().toString().padStart(2, '0')
  const midnight = hh === '00' && nn === '00' && ss === '00'

  const dd = date.getDate().toString().padStart(2, '0')
  const mm = (date.getMonth() + 1).toString().padStart(2, '0')
  const yy = date.getFullYear().toString().slice(-2)

  return full || midnight ? `${mm}/${dd}/${yy} ${hh}:${nn}:${ss}` : `${hh}:${nn}:${ss}`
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
    <div style="padding: 12px; border-radius: 6px; background: rgba(255, 255, 255, 0.95); box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15); font-family: sans-serif; background:">
      <div style="font-weight: 600; margin-bottom: 6px; color: #333; font-size: 13px;">${timeLabel}</div>
      ${seriesItems}
    </div>
  `
}

// All available colors for traces (28 colors)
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
  '#95A5A6',
  '#E74C3C',
  '#3498DB',
  '#2ECC71',
  '#F39C12',
  '#9B59B6',
  '#1ABC9C',
  '#E67E22',
  '#34495E',
  '#16A085',
  '#27AE60',
  '#2980B9',
  '#8E44AD',
  '#C0392B',
  '#D35400',
  '#7F8C8D',
  '#BDC3C7',
  '#ECF0F1',
]

// ApexCharts options matching TrendChart configuration
const apexChartOptions = computed(() => {
  const axisLabelColor = isDark.value ? '#ffffff' : undefined
  const gridBorderColor = isDark.value ? '#444444' : '#DDDDDD'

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
const echartsRealtimeContainerRef = ref<HTMLDivElement | null>(null)
let echartsInstance: echarts.ECharts | null = null
let echartsRealtimeInstance: echarts.ECharts | null = null

// Real-time data state
const realtimeData = ref<Array<{ timestamp: Date; value: number }>>([])
const isLoadingRealtime = ref(false)
// Buffer for interpolated values waiting to be added to the chart
const interpolationBuffer = ref<Array<{ timestamp: Date; value: number }>>([])
// Intervals for real-time updates
let minuteIntervalId: ReturnType<typeof setInterval> | null = null
let secondIntervalId: ReturnType<typeof setInterval> | null = null

/**
 * Interpolates minute data to second-by-second data
 * For each pair of consecutive minute values, creates 59 interpolated second values
 */
function interpolateMinutesToSeconds(
  minuteData: Array<{ timestamp: Date; value: number }>,
): Array<{ timestamp: Date; value: number }> {
  const secondData: Array<{ timestamp: Date; value: number }> = []

  for (let i = 0; i < minuteData.length - 1; i++) {
    const currentMinute = minuteData[i]
    const nextMinute = minuteData[i + 1]

    // Add the current minute point
    secondData.push({
      timestamp: new Date(currentMinute.timestamp),
      value: currentMinute.value,
    })

    // Interpolate 59 values between current and next minute
    const timeDiff = nextMinute.timestamp.getTime() - currentMinute.timestamp.getTime()
    const valueDiff = nextMinute.value - currentMinute.value

    for (let second = 1; second <= 59; second++) {
      // Calculate interpolated timestamp (evenly spaced between the two minutes)
      const interpolatedTime = new Date(
        currentMinute.timestamp.getTime() + (timeDiff * second) / 60,
      )

      // Calculate interpolated value using linear interpolation
      const interpolatedValue = currentMinute.value + (valueDiff * second) / 60

      secondData.push({
        timestamp: interpolatedTime,
        value: Math.round(interpolatedValue * 100) / 100, // Round to 2 decimal places
      })
    }
  }

  // Add the last minute point
  if (minuteData.length > 0) {
    const lastMinute = minuteData[minuteData.length - 1]
    secondData.push({
      timestamp: new Date(lastMinute.timestamp),
      value: lastMinute.value,
    })
  }

  return secondData
}

/**
 * Interpolates between two values to create 60 second-by-second data points
 * @param startValue The starting value
 * @param startTime The starting timestamp
 * @param endValue The ending value
 * @param endTime The ending timestamp
 * @returns Array of 60 interpolated data points (including endpoints)
 */
function interpolateBetweenValues(
  startValue: number,
  startTime: Date,
  endValue: number,
  endTime: Date,
): Array<{ timestamp: Date; value: number }> {
  const interpolated: Array<{ timestamp: Date; value: number }> = []
  const timeDiff = endTime.getTime() - startTime.getTime()
  const valueDiff = endValue - startValue

  // Create 60 points (0 to 59 seconds)
  for (let second = 0; second < 60; second++) {
    const interpolatedTime = new Date(startTime.getTime() + (timeDiff * second) / 60)
    const interpolatedValue = startValue + (valueDiff * second) / 60

    interpolated.push({
      timestamp: interpolatedTime,
      value: Math.round(interpolatedValue * 100) / 100, // Round to 2 decimal places
    })
  }

  return interpolated
}

// Load initial hourly data and convert to seconds
const loadInitialRealtimeData = async () => {
  isLoadingRealtime.value = true
  try {
    // Load both endpoints simultaneously
    const [minuteData, initialSingleValue] = await Promise.all([
      getHourlyDataByMinute(),
      getSingleValue(),
    ])

    const secondData = interpolateMinutesToSeconds(minuteData)
    realtimeData.value = secondData

    // Get the last value from the chart to interpolate to the new single value
    if (realtimeData.value.length > 0 && initialSingleValue !== undefined) {
      const lastPoint = realtimeData.value[realtimeData.value.length - 1]
      const nextMinuteTime = new Date(lastPoint.timestamp)
      nextMinuteTime.setMinutes(nextMinuteTime.getMinutes() + 1)

      // Create interpolation from last chart value to new single value
      const newInterpolation = interpolateBetweenValues(
        lastPoint.value,
        lastPoint.timestamp,
        initialSingleValue,
        nextMinuteTime,
      )

      // Skip the first point (it's the same as lastPoint) and add the rest to buffer
      interpolationBuffer.value = newInterpolation.slice(1)
    }
  } catch (error) {
    console.error('Error loading real-time data:', error)
  } finally {
    isLoadingRealtime.value = false
  }
}

// Fetch new single value and create interpolation buffer
const fetchNewValueAndInterpolate = async () => {
  try {
    const newValue = await getSingleValue()

    // Get the last value currently in the chart
    if (realtimeData.value.length > 0) {
      const lastPoint = realtimeData.value[realtimeData.value.length - 1]
      const nextMinuteTime = new Date(lastPoint.timestamp)
      nextMinuteTime.setMinutes(nextMinuteTime.getMinutes() + 1)

      // Create interpolation from last chart value to new single value
      const newInterpolation = interpolateBetweenValues(
        lastPoint.value,
        lastPoint.timestamp,
        newValue,
        nextMinuteTime,
      )

      // Skip the first point (it's the same as lastPoint) and add the rest to buffer
      interpolationBuffer.value = [...interpolationBuffer.value, ...newInterpolation.slice(1)]
    }
  } catch (error) {
    console.error('Error fetching new value:', error)
  }
}

// Update chart every second with rolling window
const updateChartPerSecond = () => {
  if (interpolationBuffer.value.length === 0) {
    return
  }

  // Remove first value from buffer
  const newPoint = interpolationBuffer.value.shift()
  if (!newPoint) return

  // Create a new array to ensure Vue reactivity detects the change
  const newData = [...realtimeData.value]

  // Remove first value from chart data (rolling window)
  if (newData.length > 0) {
    newData.shift()
  }

  // Add new value to chart data
  newData.push(newPoint)

  // Update the reactive ref with new array reference
  realtimeData.value = newData
}

// Start real-time updates
const startRealtimeUpdates = () => {
  // Stop any existing intervals first
  stopRealtimeUpdates()

  // Call getSingleValue every minute (60000ms)
  minuteIntervalId = setInterval(() => {
    fetchNewValueAndInterpolate()
  }, 60000)

  // Update chart every second (1000ms)
  secondIntervalId = setInterval(() => {
    updateChartPerSecond()
  }, 1000)
}

// Stop real-time updates
const stopRealtimeUpdates = () => {
  if (minuteIntervalId) {
    clearInterval(minuteIntervalId)
    minuteIntervalId = null
  }
  if (secondIntervalId) {
    clearInterval(secondIntervalId)
    secondIntervalId = null
  }
}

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
        marker: showDots.value
          ? {
              size: 4, // Increased size for better visibility
              color: traceColor,
              line: {
                color: traceColor,
                width: 0,
              },
              opacity: 1,
            }
          : {
              size: 0,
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
        type: 'line' as const,
        data: trace.data.map((point) => [point.x.getTime(), point.y]),
        lineStyle: {
          color: allColors[index],
          width: 3,
        },
        symbol: showDots.value ? ('circle' as const) : ('none' as const),
        symbolSize: showDots.value ? 3 : 0,
        smooth: false, // straight lines
        animation: true, // Always show animations for ECharts
      }
    })
})

// Plotly layout configuration
const plotlyLayout = computed((): Partial<Layout> => {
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
      type: 'date' as const,
      tickformat: '%H:%M',
      tickangle: 0,
      automargin: true,
      tickcolor: gridBorderColor, // Match grid line color
      showgrid: false, // No vertical grid lines
      linecolor: gridBorderColor, // Match horizontal grid line color
      fixedrange: false, // Always allow zoom/pan for Plotly
      tickmode: 'linear' as const,
      dtick: 3600000 * 6, // Show ticks every 6 hours (more values)
      nticks: undefined, // Let Plotly determine number of ticks
      tickfont: {
        color: axisLabelColor,
        size: 12,
        family: 'sans-serif',
      },
    },
    yaxis: {
      fixedrange: false, // Always allow zoom/pan for Plotly
      range: [0, 100],
      tickmode: 'linear' as const,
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
      duration: 750, // Always show transitions for Plotly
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
      align: 'left' as const,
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
    animation: true, // Always show animations for ECharts
    toolbox: {
      feature: {
        dataZoom: {
          yAxisIndex: 'none', // Only zoom X-axis (time axis)
          title: {
            zoom: 'Box Zoom',
            back: 'Restore Zoom',
          },
        },
        restore: {
          title: 'Restore',
        },
      },
      right: 10,
      top: 10,
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'line',
      },
      // Use extraCssText to override ECharts default inline styles
      extraCssText:
        'background-color: rgba(255, 255, 255, 0.9) !important; border: none !important; border-radius: 0 !important; box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15) !important; padding: 12px !important;',
      formatter: function (params: unknown) {
        if (!Array.isArray(params) || !params.length) return ''
        const firstParam = params[0] as {
          value?: unknown[]
          dataIndex?: number
          series?: { data?: unknown[] }
        }
        if (!firstParam.value || !Array.isArray(firstParam.value)) return ''

        // Extract timestamp from the first param (all params share the same timestamp)
        const timestamp = firstParam.value[0] as number
        const full =
          firstParam.dataIndex === 0 ||
          firstParam.dataIndex === (firstParam.series?.data?.length || 0) - 1 ||
          (new Date(timestamp).getHours() === 0 && new Date(timestamp).getMinutes() === 0)

        const timeLabel = formatLabel(timestamp, full)

        // Get visible trace indices to map seriesIndex to color
        const visibleTraceIndices = Array.from(visibleTraces.value).sort((a, b) => a - b)

        // Determine number of columns based on number of traces
        const traceCount = params.length
        let columns = 1
        if (traceCount > 10) {
          columns = 3
        } else if (traceCount > 5) {
          columns = 2
        }

        // Show all traces with their y values (extract y from value[1])
        const seriesItems = (
          params as Array<{
            value?: unknown[]
            seriesIndex?: number
            seriesName?: string
          }>
        )
          .map((p) => {
            // Extract y value from data: value is [timestamp, yValue]
            const yValue =
              Array.isArray(p.value) && p.value[1] !== undefined
                ? (p.value[1] as number)
                : ((p.value as number | undefined) ?? 0)
            // Get the trace color: p.seriesIndex corresponds to the index in visibleTraceIndices
            const traceIndex =
              p.seriesIndex !== undefined ? visibleTraceIndices[p.seriesIndex] : undefined
            const traceColor = traceIndex !== undefined ? allColors[traceIndex] : '#000000'
            return `<div style="color: #000000;"><span style="color: ${traceColor};">${p.seriesName || ''}</span>: ${yValue}</div>`
          })
          .join('')

        return `
          <div style="font-family: sans-serif;">
            <div style="font-weight: 600; margin-bottom: 4px; color: #000000;">${timeLabel}</div>
            <div style="display: grid; grid-template-columns: repeat(${columns}, 1fr); gap: 4px 12px;">
              ${seriesItems}
            </div>
          </div>
        `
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
      // boundaryGap removed for time axis (not compatible with boolean)
      axisLabel: {
        color: axisLabelColor,
        formatter: (value: number) => {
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
    dataZoom: [
      {
        type: 'inside', // Enable zoom via mouse wheel and drag
        xAxisIndex: 0,
        throttle: 50,
        zoomLock: false,
      },
    ],
    series: echartsData.value,
  }
})

// Render Plotly chart
const renderPlotly = async () => {
  await nextTick()
  if (!plotlyContainerRef.value || plotlyData.value.length === 0) return

  // Prepare data with custom hovertext for unified mode
  // Always use current showDots value to ensure markers are properly shown/hidden
  const tracesWithHovertext = plotlyData.value.map((trace, idx) => {
    const traceIndex = Array.from(visibleTraces.value).sort((a, b) => a - b)[idx]
    const traceColor = allColors[traceIndex]
    const traceData = trace as {
      x: Date[]
      y: number[]
      name: string
      line?: unknown
      hovertemplate?: string
      hoverinfo?: string
    }
    return {
      x: traceData.x,
      y: traceData.y,
      name: traceData.name,
      type: 'scatter' as const,
      // Always explicitly set mode and marker based on current showDots value
      mode: showDots.value ? ('lines+markers' as const) : ('lines' as const),
      line: traceData.line,
      marker: showDots.value
        ? {
            size: 4, // Increased size for better visibility
            color: traceColor,
            line: {
              color: traceColor,
              width: 0,
            },
            opacity: 1,
          }
        : {
            size: 0,
          },
      hovertemplate: traceData.hovertemplate,
      hoverinfo: (traceData.hoverinfo || 'skip') as 'skip',
      hovertext: traceData.y.map((y) => {
        return `<span style="color: ${traceColor};">${traceData.name}</span>: <span style="color: ${traceColor};">${y.toFixed(2)}</span>`
      }),
    } as Data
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
    lazyUpdate: false, // Always update immediately for ECharts
  })

  // Ensure chart is resized to fit container
  echartsInstance.resize()
}

// ECharts real-time option configuration
const echartsRealtimeOption = computed((): EChartsOption => {
  const axisLabelColor = isDark.value ? '#ffffff' : '#545454'
  const gridBorderColor = isDark.value ? '#444444' : '#DDDDDD'
  const bgColor = isDark.value ? '#353331' : '#ffffff'

  // Convert realtimeData to ECharts format
  const seriesData = realtimeData.value.map((point) => [point.timestamp.getTime(), point.value])

  return {
    backgroundColor: bgColor,
    animation: true,
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'line',
      },
      extraCssText:
        'background-color: rgba(255, 255, 255, 0.9) !important; border: none !important; border-radius: 0 !important; box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15) !important; padding: 12px !important;',
      formatter: function (params: unknown) {
        if (!Array.isArray(params) || !params.length) return ''
        const firstParam = params[0] as {
          value?: unknown[]
          dataIndex?: number
        }
        if (!firstParam.value || !Array.isArray(firstParam.value)) return ''

        const timestamp = firstParam.value[0] as number
        const value = firstParam.value[1] as number
        const timeLabel = formatLabelWithSeconds(timestamp, false)

        return `
          <div style="font-family: sans-serif;">
            <div style="font-weight: 600; margin-bottom: 4px; color: #000000;">${timeLabel}</div>
            <div style="color: #000000;">Value: <span style="color: ${greenery};">${value}</span></div>
          </div>
        `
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
      axisLabel: {
        color: axisLabelColor,
        formatter: (value: number) => {
          return formatLabelWithSeconds(value, false)
        },
        fontSize: 12,
        fontFamily: 'sans-serif',
      },
      axisLine: {
        show: true,
        lineStyle: {
          color: gridBorderColor,
        },
      },
      splitLine: {
        show: false,
      },
    },
    yAxis: {
      type: 'value',
      min: 0,
      max: 100,
      splitNumber: 10,
      axisLabel: {
        color: axisLabelColor,
        formatter: (value: number) => value.toLocaleString(),
        fontSize: 12,
        fontFamily: 'sans-serif',
      },
      axisLine: {
        show: false,
      },
      splitLine: {
        show: true,
        lineStyle: {
          color: gridBorderColor,
        },
      },
    },
    dataZoom: [
      {
        type: 'inside',
        xAxisIndex: 0,
        throttle: 50,
        zoomLock: false,
      },
    ],
    series: [
      {
        name: 'Real-time Data',
        type: 'line',
        data: seriesData,
        lineStyle: {
          color: greenery,
          width: 3,
        },
        symbol: 'none',
        smooth: false,
        animation: true,
      },
    ],
  }
})

// Track if this is the first render
let isFirstRealtimeRender = true

// Render ECharts real-time chart
const renderEChartsRealtime = async () => {
  await nextTick()
  if (!echartsRealtimeContainerRef.value || realtimeData.value.length === 0) return

  // Check if instance exists and is still valid
  if (echartsRealtimeInstance) {
    const isDisposed = echartsRealtimeInstance.isDisposed()
    if (isDisposed || echartsRealtimeInstance.getDom() !== echartsRealtimeContainerRef.value) {
      if (!isDisposed) {
        echartsRealtimeInstance.dispose()
      }
      echartsRealtimeInstance = null
      isFirstRealtimeRender = true
    }
  }

  // Initialize if needed
  if (!echartsRealtimeInstance) {
    echartsRealtimeInstance = echarts.init(echartsRealtimeContainerRef.value)
    isFirstRealtimeRender = true
  }

  if (isFirstRealtimeRender) {
    // First render: set full option
    echartsRealtimeInstance.setOption(echartsRealtimeOption.value, {
      notMerge: true,
      lazyUpdate: false,
    })
    isFirstRealtimeRender = false
  } else {
    // Subsequent renders: update only series data for better performance
    const seriesData = realtimeData.value.map((point) => [point.timestamp.getTime(), point.value])
    echartsRealtimeInstance.setOption(
      {
        series: [
          {
            data: seriesData,
          },
        ],
      },
      {
        notMerge: false,
        lazyUpdate: false,
      },
    )
  }

  // Ensure chart is resized to fit container
  echartsRealtimeInstance.resize()
}

// Watch for library changes and re-render
watch(
  selectedLibrary,
  async (newLibrary) => {
    await nextTick()
    // Wait a bit more for DOM to be ready when switching tabs
    await nextTick()
    if (newLibrary === 'plotly') {
      stopRealtimeUpdates()
      renderPlotly()
    } else if (newLibrary === 'echarts') {
      stopRealtimeUpdates()
      renderECharts()
    } else if (newLibrary === 'echarts-realtime') {
      renderEChartsRealtime()
      // Start real-time updates when switching to real-time tab
      if (realtimeData.value.length > 0) {
        startRealtimeUpdates()
      }
    } else {
      stopRealtimeUpdates()
    }
  },
  { immediate: true },
)

// Watch for data/option changes and re-render current chart
watch([visibleTraces, showDots, allTracesData, isDark], async () => {
  await nextTick()
  if (selectedLibrary.value === 'plotly') {
    renderPlotly()
  } else if (selectedLibrary.value === 'echarts') {
    renderECharts()
  }
})

// Watch real-time data changes and re-render real-time chart
watch([realtimeData, isDark], async () => {
  await nextTick()
  if (selectedLibrary.value === 'echarts-realtime') {
    renderEChartsRealtime()
  }
})

// Watch performanceMode only for ApexCharts (ApexCharts will react automatically via computed)
watch([performanceMode], () => {
  // ApexCharts will update automatically via its computed options
  // No need to manually re-render
})

// Handle resize
const handleResize = () => {
  if (selectedLibrary.value === 'plotly' && plotlyContainerRef.value) {
    Plotly.Plots.resize(plotlyContainerRef.value as unknown as Plotly.PlotlyHTMLElement)
  } else if (selectedLibrary.value === 'echarts' && echartsInstance) {
    echartsInstance.resize()
  } else if (selectedLibrary.value === 'echarts-realtime' && echartsRealtimeInstance) {
    echartsRealtimeInstance.resize()
  }
}

onMounted(async () => {
  // Dataset initialized - Chart Performance Test ready
  // Load initial real-time data
  await loadInitialRealtimeData()

  // Start real-time updates if we're on the real-time tab
  if (selectedLibrary.value === 'echarts-realtime' && realtimeData.value.length > 0) {
    startRealtimeUpdates()
  }

  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  stopRealtimeUpdates()
  if (echartsInstance) {
    echartsInstance.dispose()
    echartsInstance = null
  }
  if (echartsRealtimeInstance) {
    echartsRealtimeInstance.dispose()
    echartsRealtimeInstance = null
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
      <button
        @click="selectedLibrary = 'echarts-realtime'"
        :class="[
          'px-4 py-2 text-sm font-medium transition-colors border-b-2 -mb-[2px]',
          selectedLibrary === 'echarts-realtime'
            ? 'border-clover text-clover dark:border-eos-greenery dark:text-eos-greenery'
            : 'border-transparent text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100',
        ]"
      >
        ECharts Real-time
      </button>
    </div>

    <!-- Chart Container -->
    <div class="bordered none flex-1 flex flex-col p-4 min-h-0">
      <!-- Controls -->
      <div v-if="selectedLibrary !== 'echarts-realtime'" class="flex items-center gap-5 mb-4">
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
          <Switch v-model:checked="showDots" class="text-nowrap"> Show Dots</Switch>
          <Switch
            v-if="selectedLibrary === 'apexcharts'"
            v-model:checked="performanceMode"
            class="text-nowrap"
          >
            Performance Mode
          </Switch>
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

        <!-- ECharts Real-time -->
        <div v-if="selectedLibrary === 'echarts-realtime'" class="h-full w-full">
          <div v-if="isLoadingRealtime" class="h-full flex items-center justify-center">
            <p class="text-gray-600 dark:text-gray-400">Loading real-time data...</p>
          </div>
          <div v-else ref="echartsRealtimeContainerRef" class="h-full w-full" />
        </div>
      </div>
    </div>

    <!-- Capabilities Comparison Table -->
    <div class="bordered rounded-lg p-4 bg-gray-50 dark:bg-gray-800/50">
      <h3 class="text-lg font-semibold mb-3 text-gray-700 dark:text-gray-300">
        Chart Library Comparison
      </h3>
      <div class="overflow-x-auto">
        <table class="w-full text-xs">
          <thead>
            <tr class="border-b border-gray-200 dark:border-gray-700">
              <th class="text-left py-2 px-3 font-semibold text-gray-700 dark:text-gray-300">
                Aspect / Dimension
              </th>
              <th class="text-left py-2 px-3 font-semibold text-gray-700 dark:text-gray-300">
                ApexCharts
              </th>
              <th class="text-left py-2 px-3 font-semibold text-gray-700 dark:text-gray-300">
                Plotly.js
              </th>
              <th class="text-left py-2 px-3 font-semibold text-gray-700 dark:text-gray-300">
                Apache ECharts
              </th>
            </tr>
          </thead>
          <tbody class="text-gray-600 dark:text-gray-400">
            <tr class="border-b border-gray-100 dark:border-gray-700/50">
              <td class="py-2 px-3 font-medium">Rendering Engine</td>
              <td class="py-2 px-3">SVG (pure, DOM-based)</td>
              <td class="py-2 px-3">SVG by default; WebGL support (scattergl, heatmapgl)</td>
              <td class="py-2 px-3">Canvas / zrender (optimized for performance)</td>
            </tr>
            <tr class="border-b border-gray-100 dark:border-gray-700/50">
              <td class="py-2 px-3 font-medium">Chart Types</td>
              <td class="py-2 px-3">
                Common charts (12+ types): line, bar, area, pie, radar, heatmap
              </td>
              <td class="py-2 px-3">
                Very broad: basic + scientific/statistical/3D/financial plots
              </td>
              <td class="py-2 px-3">
                Broad set: line, bar, area, heatmap, candlestick, maps, dashboards
              </td>
            </tr>
            <tr class="border-b border-gray-100 dark:border-gray-700/50">
              <td class="py-2 px-3 font-medium">Interactivity</td>
              <td class="py-2 px-3">Responsive, animations, tooltips, zoom/pan (basic)</td>
              <td class="py-2 px-3">
                Very interactive: hover, zoom, pan, selection, subplots, 3D rotations
              </td>
              <td class="py-2 px-3">
                Rich interactivity: zoom/pan, responsive, theming, dynamic updates
              </td>
            </tr>
            <tr class="border-b border-gray-100 dark:border-gray-700/50">
              <td class="py-2 px-3 font-medium">Performance & Data Volume</td>
              <td class="py-2 px-3">
                Good for small–medium datasets. Performance degrades with large data (SVG/DOM)
              </td>
              <td class="py-2 px-3">
                Strong, especially with WebGL mode — suitable for large datasets
              </td>
              <td class="py-2 px-3">
                Designed to scale: handles large datasets, optimized Canvas rendering
              </td>
            </tr>
            <tr class="border-b border-gray-100 dark:border-gray-700/50">
              <td class="py-2 px-3 font-medium">Data Points (no perf loss)</td>
              <td class="py-2 px-3">~1K-5K points</td>
              <td class="py-2 px-3">10K+ points (with WebGL: 100K+)</td>
              <td class="py-2 px-3">10K+ points (optimized for big data)</td>
            </tr>
            <tr class="border-b border-gray-100 dark:border-gray-700/50">
              <td class="py-2 px-3 font-medium">Traces/Series (no perf loss)</td>
              <td class="py-2 px-3">~5-10 traces</td>
              <td class="py-2 px-3">20+ traces</td>
              <td class="py-2 px-3">20+ traces</td>
            </tr>
            <tr class="border-b border-gray-100 dark:border-gray-700/50">
              <td class="py-2 px-3 font-medium">Bundle Size / Ease of Use</td>
              <td class="py-2 px-3">
                Relatively lightweight, simpler setup, good for quick dashboards
              </td>
              <td class="py-2 px-3">Larger bundle, more complex, steeper learning curve</td>
              <td class="py-2 px-3">Moderate complexity, more configuration but powerful</td>
            </tr>
            <tr class="border-b border-gray-100 dark:border-gray-700/50">
              <td class="py-2 px-3 font-medium">Typical Use Cases</td>
              <td class="py-2 px-3">
                Dashboards with moderate data, business charts, ease-of-setup
              </td>
              <td class="py-2 px-3">
                Scientific/analytics/data-heavy/financial, 3D, complex interactivity
              </td>
              <td class="py-2 px-3">
                High-volume dashboards, real-time streams, large datasets, financial
              </td>
            </tr>
            <tr>
              <td class="py-2 px-3 font-medium">Trade-offs / Weaknesses</td>
              <td class="py-2 px-3">
                SVG/DOM performance degrades with large data; not ideal for big data
              </td>
              <td class="py-2 px-3">
                Larger bundle; performance depends on mode; more complex configuration
              </td>
              <td class="py-2 px-3">
                More complex configuration; requires more setup; documentation gaps
              </td>
            </tr>
          </tbody>
        </table>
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

/* ECharts tooltip styling - basic black and white */
/* Using extraCssText in config, but keeping CSS as fallback */
:deep(.echarts-tooltip) {
  background-color: #ffffff !important;
  border: none !important;
  border-radius: 0 !important;
  box-shadow: none !important;
  font-family: sans-serif !important;
  color: #ff0000 !important;
}
</style>
