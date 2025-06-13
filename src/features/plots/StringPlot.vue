<script setup lang="ts">
import { computed, ref, nextTick, onMounted, onUnmounted, watch, type Ref } from 'vue'
import { useRoute } from 'vue-router'
import { useStringPlot } from '@/api/string/useStringPlot'
import Plotly from 'plotly.js-dist'
import type { Data } from 'plotly.js'
import {
  usePlotDateUrlSync,
  usePlotMeasuresUrlSync,
  usePlotPbusUrlSync,
  usePlotSwitchesUrlSync,
} from './hooks'

// const trace: Partial<Plotly.PlotData> = {
//   x: [/* array of x-values: numbers, strings, or Date objects */],
//   y: [/* array of y-values: numbers or null */],
//   type: 'scatter', // could also be 'bar', 'box', etc.
//   mode: 'lines', // or 'markers', 'lines+markers', etc.
//   name: 'Label for legend',
//   line: {
//     color: '#hex',    // optional
//     width: number,    // optional
//     shape: 'linear' | 'spline' | 'hv' | 'vh' | 'hvh' | 'vhv', // optional
//   },
//   visible: true | false | 'legendonly',
//   hoverinfo: 'x+y+name' | 'none' | etc., // optional
//   showlegend: true | false, // optional
//   // ... other style or data options
// }

const labels = {
  temp: 'Temperature',
  soc: 'SoC',
  voltage: 'Voltage',
  current: 'Current',
  power: 'Power',
}

const route = useRoute()
const stringId = computed(
  () =>
    Number(
      Array.isArray(route.params.stringId) ? route.params.stringId[0] : route.params.stringId,
    ) || 0,
)

// RANGE OPTIONS
const { start, end } = usePlotDateUrlSync()

// MEASURES OPTIONS
const measures = usePlotMeasuresUrlSync()

const {
  stringCurrent,
  measure: measure1,
  isLoading: isLoading1,
} = useStringPlot(stringId, measures.measure1 as Ref)

const {
  measure: measure2,
  isLoading: isLoading2,
  cancelQuery,
} = useStringPlot(stringId, measures.measure2 as Ref)
const isLoading = computed(() => isLoading1.value || (measures.measure2 && isLoading2.value))

// CHART OPTIONS
const { overlayStringCurrent, singlePointHover } = usePlotSwitchesUrlSync()

const pbus = computed(() =>
  Array.from({ length: 28 }, (_, i) => ({ label: `${i + 1}`, id: i + 1 })),
)

const { pbuStatus } = usePlotPbusUrlSync(pbus.value.length)
const selectPBUMode = ref<boolean | null>(null)
const handlePBUSelection = (pbuId: number, start?: boolean) => {
  if (start) selectPBUMode.value = !pbuStatus.value[pbuId]
  if (selectPBUMode.value === null) return
  pbuStatus.value[pbuId] = selectPBUMode.value
  renderPlotly()
}

const plotlyContainerRef = ref<HTMLDivElement | null>(null)
const currentZoomRange = ref<{ start: Date | null; end: Date | null }>({ start: null, end: null })
let resizeObserver: ResizeObserver | null = null

onMounted(() => {
  if (plotlyContainerRef.value) {
    resizeObserver = new ResizeObserver(() => {
      if (plotlyContainerRef.value) {
        Plotly.Plots.resize(plotlyContainerRef.value)
      }
    })
    resizeObserver.observe(plotlyContainerRef.value)
  }
})

onUnmounted(() => {
  cancelQuery()
  if (resizeObserver && plotlyContainerRef.value) {
    resizeObserver.unobserve(plotlyContainerRef.value)
    resizeObserver.disconnect()
    resizeObserver = null
  }
})

// Update renderPlotly to use pbuStatus
let prevHasY2 = false
const renderPlotly = async () => {
  await nextTick()
  const el = plotlyContainerRef.value
  if (!el) return
  const traces: Data[] = []

  // Always add stringCurrent and measure1 traces
  // First, add all PBU traces
  type PlotTrace = { x: string[]; y: number[]; id?: number }

  measure1.value?.forEach((trace: PlotTrace, pos: number) => {
    const cleanedTrace = {
      ...trace,
      x: trace.x.map((ts) => new Date(ts)),
      y: trace.y.map((val) => (typeof val === 'number' && !isNaN(val) ? val : null)),
    }

    traces.push({
      x: cleanedTrace.x,
      y: cleanedTrace.y,
      type: 'scatter',
      mode: 'lines+markers',
      connectgaps: false,
      name: `PBU ${trace.id ?? pos + 1}`,
      line: { color: pbuPalette[pos] || '#000', width: 1 },
      marker: { size: 3 },
      visible: pbuStatus.value[pos + 1],
      hoverinfo: 'x+y+name',
      showlegend: false,
    })
  })

  // Then, add stringCurrent trace so it renders above
  traces.push({
    x: stringCurrent.value?.x?.map((ts: string) => new Date(ts)) || [],
    y: stringCurrent.value?.y || [],
    type: 'scatter',
    mode: 'lines+markers',
    marker: { size: 3 },
    name: `String ${labels[measures.measure1.value]}`,
    line: { color: '#000', width: 2 },
    visible: overlayStringCurrent.value,
    hoverinfo: 'x+y+name',
    showlegend: false,
  })

  // Only add measure2 traces and yaxis2 if measure2 is present and has data
  let hasY2 = false
  if (measures.measure2.value && Array.isArray(measure2.value) && measure2.value.length > 0) {
    measure2.value.forEach((trace, pos) => {
      if (
        trace &&
        Array.isArray(trace.x) &&
        trace.x.length > 0 &&
        Array.isArray(trace.y) &&
        trace.y.length > 0
      ) {
        traces.push({
          x: trace.x.map((ts: string) => new Date(ts)),
          y: trace.y,
          type: 'scatter',
          mode: 'lines+markers',
          connectgaps: false,
          name: `PBU ${trace.id ?? pos + 1}`,
          line: { color: pbuPalette[pos] || '#000', width: 1, dash: 'dot' },
          marker: { size: 3 },
          visible: pbuStatus.value[pos],
          hoverinfo: 'x+y+name',
          showlegend: false,
          yaxis: 'y2',
        })
        hasY2 = true
      }
    })
  }

  // Build layout, only add yaxis2 if measure2 is present and at least one y2 trace is added
  const layout: Partial<Plotly.Layout> = {
    margin: { t: 10, b: 40 },
    showlegend: false,
    xaxis: {
      type: 'date',
      tickformat: '%H:%M\n%b %d',
      tickangle: -45,
      automargin: true,
    },
    yaxis: {
      fixedrange: false,
      // Add a solid line sample before the measure name
      title: { text: `${labels[measures.measure1.value] || 'Measure 1'}` },
    },
    transition: { duration: 0, easing: 'linear' },
    hovermode: singlePointHover.value ? 'closest' : 'x unified',
  }
  if (currentZoomRange.value.start && currentZoomRange.value.end) {
    if (!layout.xaxis) layout.xaxis = {}
    layout.xaxis.range = [currentZoomRange.value.start, currentZoomRange.value.end]
  }
  if (hasY2) {
    layout.yaxis2 = {
      fixedrange: false,
      // Add a dotted line sample before the measure name
      title: { text: `${measures.measure2.value || 'Measure 2'} ⋯⋯` },
      overlaying: 'y',
      side: 'right',
    }
  }

  // Force full redraw if toggling from no y2 to y2
  if (hasY2 && !prevHasY2) {
    Plotly.purge(el)
  }
  prevHasY2 = hasY2

  Plotly.react(el, traces, layout, {
    responsive: true,
    displayModeBar: false,
    displaylogo: false,
    showTips: false,
  })

  // @ts-ignore
  const xValues = traces.flatMap((t) => t.x as Date[])
  const allX = xValues.filter(Boolean).sort((a, b) => a.getTime() - b.getTime())
  if (allX.length) {
    currentZoomRange.value = { start: allX[0], end: allX[allX.length - 1] }
  }
}

watch(
  [start, end, singlePointHover, overlayStringCurrent, measure1, measure2, isLoading],
  () => {
    if (!isLoading.value && measure1) renderPlotly()
    currentZoomRange.value = { start: null, end: null }
  },
  { immediate: true },
)

const zoomFactor = 0.2

const handleZoom = (direction: 'in' | 'out') => {
  const el = plotlyContainerRef.value
  if (!el || !currentZoomRange.value.start || !currentZoomRange.value.end) return

  const fullX =
    stringCurrent.value?.x?.map((ts: string) => new Date(ts).getTime()).sort((a, b) => a - b) || []
  if (!fullX.length) return

  const fullStart = fullX[0]
  const fullEnd = fullX[fullX.length - 1]

  const start = currentZoomRange.value.start.getTime()
  const end = currentZoomRange.value.end.getTime()
  const center = (start + end) / 2
  const range = end - start
  const delta = range * zoomFactor * (direction === 'in' ? 1 : -1)

  let newStart = center - (range - delta) / 2
  let newEnd = center + (range - delta) / 2

  newStart = Math.max(fullStart, newStart)
  newEnd = Math.min(fullEnd, newEnd)

  Plotly.relayout(el, { 'xaxis.range': [new Date(newStart), new Date(newEnd)] })
  currentZoomRange.value = { start: new Date(newStart), end: new Date(newEnd) }
}

const handleZoomReset = () => {
  const el = plotlyContainerRef.value
  if (!el) return
  const xValues = stringCurrent.value?.x?.map((ts: string) => new Date(ts)) || []
  if (xValues.length) {
    const sorted = xValues.sort((a, b) => a.getTime() - b.getTime())
    const start = sorted[0]
    const end = sorted[sorted.length - 1]
    Plotly.relayout(el, { 'xaxis.range': [start, end] })
    currentZoomRange.value = { start, end }
  }
}

window.addEventListener('mouseup', () => {
  selectPBUMode.value = null
})

const pbuPalette = [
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
</script>
<template>
  <!-- Main Content -->
  <main class="flex flex-1 overflow-auto bg-white">
    <div class="relative flex-grow overflow-hidden">
      <div class="absolute right-2 top-2 z-20 flex gap-2">
        <!-- <button @click="handleZoom('in')" class="rounded bg-eos-greenery px-2 py-1 text-white">
          +
        </button>
        <button
          @click="handleZoom('out')"
          :disabled="
            !currentZoomRange.start ||
            !currentZoomRange.end ||
            (currentZoomRange.start.getTime() <=
              (stringCurrent?.x?.map((ts) => new Date(ts).getTime())[0] ?? 0) &&
              currentZoomRange.end.getTime() >=
                (stringCurrent?.x?.map((ts) => new Date(ts).getTime())[
                  stringCurrent?.x?.length - 1 || 0
                ] ?? 0))
          "
          class="rounded bg-eos-greenery px-2 py-1 text-white disabled:opacity-50"
        >
          −
        </button> -->
        <button @click="handleZoomReset" class="rounded bg-eos-greenery px-2 py-1 text-white">
          Reset Zoom
        </button>
      </div>
      <!-- {{ stringCurrent?.y }} -->
      <div id="plotly-container" class="h-full w-full" ref="plotlyContainerRef"></div>
      <transition name="fade">
        <div
          v-if="isLoading"
          class="backdrop-blur-sm absolute inset-0 z-10 flex flex-col items-center justify-center bg-white/70"
        >
          <svg class="animate-spin mb-4" width="48" height="48" viewBox="0 0 48 48" fill="none">
            <circle
              cx="24"
              cy="24"
              r="20"
              class="stroke-eos-greenery"
              stroke-width="4"
              opacity="0.2"
            />
            <path
              d="M44 24a20 20 0 0 0-20-20"
              class="stroke-eos-greenery"
              stroke-width="4"
              stroke-linecap="round"
            />
          </svg>
          <div class="text-lg text-eos-greenery font-semibold">Loading data...</div>
        </div>
      </transition>
    </div>
    <div>
      <ul class="bordered flex flex-col gap-.5 p-4">
        <li
          v-for="pbu in pbus"
          :key="pbu.id"
          class="whitespace- flex cursor-pointer select-none items-center gap-3 transition-opacity"
          :class="pbuStatus[pbu.id] ? 'opacity-100' : 'opacity-30'"
          @mousedown="handlePBUSelection(pbu.id, true)"
          @mouseenter="handlePBUSelection(pbu.id)"
        >
          <div
            class="h-2 w-10 rounded"
            :style="{ backgroundColor: pbuPalette[Number(pbu.label) - 1] }"
          ></div>
          <div whitespace-nowrap>PBU {{ pbu.label }}</div>
        </li>
      </ul>
    </div>
  </main>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
.fade-enter-to,
.fade-leave-from {
  opacity: 1;
}
</style>
