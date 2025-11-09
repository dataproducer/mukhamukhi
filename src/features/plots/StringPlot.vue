<script setup lang="ts">
import { computed, ref, nextTick, onMounted, onUnmounted, watch, type Ref } from 'vue'
import { useRoute } from 'vue-router'
import { useStringPlot } from '@/api/string/useStringPlot'
import { useDarkMode } from '@/composables/useDarkMode'
import Plotly from 'plotly.js-dist'
import type { Data } from 'plotly.js'
import {
  usePlotDateUrlSync,
  usePlotMeasuresUrlSync,
  usePlotPbusUrlSync,
  usePlotSwitchesUrlSync,
} from './hooks'

import PbuListItem from './components/PbuListItem.vue'
import PlotInfoModal from './components/PlotInfoModal.vue'

const labels = {
  temp: 'Temperature',
  soc: 'SoC',
  voltage: 'Voltage',
  current: 'Current',
  power: 'Power',
}

const route = useRoute()
const { isDark } = useDarkMode()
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

const { measure: measure1, isLoading: isLoading1 } = useStringPlot(
  stringId,
  measures.measure1 as Ref,
)

// API call for overlay data
const {
  stringCurrent: stringCurrentOverlay,
  isLoading: isLoadingOverlay,
  cancelQuery: cancelQueryOverlay,
} = useStringPlot(stringId, computed(() => measures.overlay.value) as Ref)

const isLoading = computed(() => isLoading1.value || (measures.overlay && isLoadingOverlay.value))

// CHART OPTIONS
const { singlePointHover, showDots } = usePlotSwitchesUrlSync()

const pbus = computed(() =>
  Array.from({ length: 28 }, (_, i) => ({ label: `${i + 1}`, id: i + 1 })),
)

const { pbuStatus } = usePlotPbusUrlSync(pbus.value.length)
const selectPBUMode = ref<boolean | null>(null)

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
  cancelQueryOverlay()
  if (resizeObserver && plotlyContainerRef.value) {
    resizeObserver.unobserve(plotlyContainerRef.value)
    resizeObserver.disconnect()
    resizeObserver = null
  }
})

const renderPlotly = async () => {
  await nextTick()
  const el = plotlyContainerRef.value
  if (!el) return
  const traces: Data[] = []

  // Always add stringCurrent and measure1 traces
  // First, add all PBU traces
  type PlotTrace = { x: string[]; y: number[]; id?: number }

  const layout: Partial<Plotly.Layout> = {
    margin: { t: 10, b: 40 },
    showlegend: false,
    plot_bgcolor: isDark.value ? '#353331' : '#ffffff',
    paper_bgcolor: isDark.value ? '#353331' : '#ffffff',
    font: {
      color: isDark.value ? '#c9c9c9' : '#545454',
    },
    xaxis: {
      type: 'date',
      tickformat: '%H:%M\n%b %d',
      tickangle: -45,
      automargin: true,
      tickcolor: isDark.value ? '#c9c9c9' : '#545454',
      gridcolor: isDark.value ? '#404040' : '#e5e5e5',
      linecolor: isDark.value ? '#c9c9c9' : '#545454',
    },
    yaxis: {
      fixedrange: false,
      title: { text: `${labels[measures.measure1.value] || 'Measure 1'}` },
      /*rangemode: 'tozero',*/
      tickcolor: isDark.value ? '#c9c9c9' : '#545454',
      gridcolor: isDark.value ? '#404040' : '#e5e5e5',
      linecolor: isDark.value ? '#c9c9c9' : '#545454',
    },
    transition: { duration: 0, easing: 'linear' },
    hovermode: singlePointHover.value ? 'closest' : 'x unified',
  }

  measure1.value?.forEach((trace: PlotTrace, pos: number) => {
    const cleanedTrace = {
      ...trace,
      x: trace.x.map((ts) => new Date(ts)),
      y: trace.y.map((val) => (typeof val === 'number' && !isNaN(val) ? val : null)),
    }

    traces.push({
      x: cleanedTrace.x,
      y: cleanedTrace.y,
      type: 'scattergl',
      mode: showDots.value ? 'lines+markers' : 'lines',
      connectgaps: true,
      name: `PBU ${trace.id ?? pos + 1}`,
      line: { color: pbuPalette[pos] || '#000', width: 2 },
      marker: { size: 3 },
      visible: pbuStatus.value[pos + 1],
      hoverinfo: 'x+y+name',
      showlegend: false,
    })
  })

  // Handle Measure 2 overlay based on selection
  if (measures.overlay.value === 'current') {
    traces.push({
      x: stringCurrentOverlay.value?.x.map((ts: string) => new Date(ts)) || [],
      y: stringCurrentOverlay.value?.y || [],
      type: 'scattergl',
      mode: showDots.value ? 'lines+markers' : 'lines',
      marker: { size: 3 },
      name: 'String Current',
      line: { color: '#000', width: 2},
      visible: true,
      hoverinfo: 'x+y+name',
      showlegend: false,
      yaxis: 'y2',
    })
    layout.yaxis2 = {
      fixedrange: false,
      title: { text: 'String Current (A)' },
      overlaying: 'y',
      side: 'right',
      tickcolor: isDark.value ? '#c9c9c9' : '#545454',
      gridcolor: isDark.value ? '#404040' : '#e5e5e5',
      linecolor: isDark.value ? '#c9c9c9' : '#545454',
    }
  } else if (measures.overlay.value === 'power') {
    traces.push({
      x: stringCurrentOverlay.value?.x.map((ts: string) => new Date(ts)) || [],
      y: stringCurrentOverlay.value?.y.map((val) => (val || 0) / 1000) || [], // Convert to KW
      type: 'scattergl',
      mode: showDots.value ? 'lines+markers' : 'lines',
      marker: { size: 3 },
      name: 'String Power',
      line: { color: '#000', width: 2 },
      visible: true,
      hoverinfo: 'x+y+name',
      showlegend: false,
      yaxis: 'y2',
    })
    layout.yaxis2 = {
      fixedrange: false,
      title: { text: 'String Power (KW)' },
      overlaying: 'y',
      side: 'right',
      tickcolor: isDark.value ? '#c9c9c9' : '#545454',
      gridcolor: isDark.value ? '#404040' : '#e5e5e5',
      linecolor: isDark.value ? '#c9c9c9' : '#545454',
    }
  }

  // if (hasStringCurrent) {

  // } else {
  //   delete layout.yaxis2
  // }

  Plotly.newPlot(el, traces, layout, {
    responsive: true,
    displayModeBar: true,
    displaylogo: false,
    showTips: false,
  })

  // @ts-expect-error Plotly types are not fully compatible with Vue
  const xValues = traces.flatMap((t) => t.x as Date[])
  const allX = xValues.filter(Boolean).sort((a, b) => a.getTime() - b.getTime())
  if (allX.length) {
    currentZoomRange.value = { start: allX[0], end: allX[allX.length - 1] }
  }
}

watch(
  [start, end, singlePointHover, showDots, measure1, measures.overlay, isLoading, isDark],
  () => {
    if (!isLoading.value && measure1.value) renderPlotly()
    currentZoomRange.value = { start: null, end: null }
  },
  { immediate: true },
)

// eslint-disable-next-line @typescript-eslint/no-unused-vars
function selectStart(id: number, _: MouseEvent) {
  // Toggle immediately and set drag‑select mode
  selectPBUMode.value = !pbuStatus.value[id]
  pbuStatus.value[id] = selectPBUMode.value
  renderPlotly()
}

function selectHover(id: number) {
  if (selectPBUMode.value === null) return
  pbuStatus.value[id] = selectPBUMode.value
  renderPlotly()
}

function isolate(id: number) {
  Object.keys(pbuStatus.value).forEach((k) => (pbuStatus.value[+k] = false))
  pbuStatus.value[id] = true
  renderPlotly()
}

function showAll() {
  Object.keys(pbuStatus.value).forEach((k) => (pbuStatus.value[+k] = true))
  renderPlotly()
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
    <div class="relative">
      <div class="absolute top-2 z-20 flex gap-2 -left-10">
        <PlotInfoModal ref="plotInfoModal" />
      </div>

      <ul class="bordered h-full flex flex-col gap-.5 bg-background p-4">
        <PbuListItem
          v-for="pbu in pbus"
          :key="pbu.id"
          :id="pbu.id"
          :label="pbu.label"
          :isActive="pbuStatus[pbu.id]"
          :color="pbuPalette[pbu.id - 1]"
          @select-start="selectStart"
          @select-hover="selectHover"
          @isolate="isolate"
          @show-all="showAll"
        />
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
