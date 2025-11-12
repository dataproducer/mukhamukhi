<script setup lang="ts">
import { computed, ref, nextTick, onMounted, onUnmounted, watch } from 'vue'
import { useDarkMode } from '@/composables/useDarkMode'
import Plotly from 'plotly.js-dist'
import type { Data } from 'plotly.js'
import { usePlotSwitchesUrlSync } from '../hooks'
import PlotChartListItem from './PlotChartListItem.vue'
import PlotInfoModal from './PlotInfoModal.vue'

type PlotTrace = { x: string[]; y: number[]; id?: number | string }

interface PlotChildItem {
  id: number | string
  label: string
}

interface Props {
  // Children configuration
  children: PlotChildItem[]
  childrenData: PlotTrace[] | undefined
  isLoadingChildren: boolean

  // Overlay configuration (optional)
  overlayData?: { x: string[]; y: number[] } | undefined
  overlayLabel?: string
  overlayConfig?: {
    yAxisLabel: string
    color?: string
    transform?: (val: number) => number
  }
  isLoadingOverlay?: boolean

  // Measure configuration
  measureLabel: string

  // Color palette
  //colorPalette?: string[]

  // Chart customization
  yAxisRangeMode?: 'tozero' | 'normal' | 'nonnegative'

  // Navigation: function to generate navigation URL for a child item
  getNavigationUrl?: (childId: number | string) => string | undefined
}

const palette = [
  [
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
  ],
  [
    '#ffb3b3',
    '#ff8a8a',
    '#ff6666',
    '#ff4d4d',
    '#ff3333',
    '#e61a1a',
    '#cc0000',
    '#a0baff',
    '#80a5ff',
    '#5c8dff',
    '#3a78ff',
    '#1f64ff',
    '#0a4be6',
    '#003acc',
    '#6ef2ff',
    '#47e6ff',
    '#1fd8f2',
    '#00c6e6',
    '#00b2cc',
    '#009eb3',
    '#008899',
    '#ffd699',
    '#ffc266',
    '#ffad33',
    '#ff9900',
    '#e68a00',
    '#cc7a00',
    '#b36b00',
  ],
]
const colorPalette = computed(() => palette[isDark.value ? 1 : 0])

const props = withDefaults(defineProps<Props>(), {
  // colorPalette: () => [
  //   '#771d1d',
  //   '#9b1c1c',
  //   '#c81e1e',
  //   '#e02424',
  //   '#f05252',
  //   '#f98080',
  //   '#f8b4b4',
  //   '#233876',
  //   '#1e429f',
  //   '#1a56db',
  //   '#1c64f2',
  //   '#3f83f8',
  //   '#76a9fa',
  //   '#a4cafe',
  //   '#014451',
  //   '#05505c',
  //   '#036672',
  //   '#047481',
  //   '#0694a2',
  //   '#16bdca',
  //   '#7edce2',
  //   '#633112',
  //   '#723b13',
  //   '#8e4b10',
  //   '#9f580a',
  //   '#c27803',
  //   '#e3a008',
  //   '#faca15',
  // ],
  yAxisRangeMode: 'tozero',
  isLoadingOverlay: false,
})

const { isDark } = useDarkMode()
const { singlePointHover, showDots } = usePlotSwitchesUrlSync()

const isLoading = computed(
  () => props.isLoadingChildren || (props.overlayData && props.isLoadingOverlay),
)

// Track visibility status for each child
const childStatus = ref<Record<number, boolean>>({})

// Initialize all children as visible
watch(
  () => props.children,
  (newChildren) => {
    newChildren.forEach((child) => {
      if (childStatus.value[child.id as number] === undefined) {
        childStatus.value[child.id as number] = true
      }
    })
  },
  { immediate: true },
)

const selectChildMode = ref<boolean | null>(null)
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
      title: { text: props.measureLabel },
      rangemode: props.yAxisRangeMode,
      tickcolor: isDark.value ? '#c9c9c9' : '#545454',
      gridcolor: isDark.value ? '#404040' : '#e5e5e5',
      linecolor: isDark.value ? '#c9c9c9' : '#545454',
    },
    transition: { duration: 0, easing: 'linear' },
    hovermode: singlePointHover.value ? 'closest' : 'x unified',
  }

  // Add child traces
  props.childrenData?.forEach((trace: PlotTrace, pos: number) => {
    const cleanedTrace = {
      ...trace,
      x: trace.x.map((ts) => new Date(ts)),
      y: trace.y.map((val) => (typeof val === 'number' && !isNaN(val) ? val : null)),
    }

    const childId = typeof trace.id === 'number' ? trace.id : (props.children[pos]?.id ?? pos + 1)
    traces.push({
      x: cleanedTrace.x,
      y: cleanedTrace.y,
      type: 'scattergl',
      mode: showDots.value ? 'lines+markers' : 'lines',
      connectgaps: false,
      name: props.children.find((c) => c.id === childId)?.label || `Item ${childId}`,
      line: { color: colorPalette.value[pos] || '#000', width: 2 },
      marker: { size: 3 },
      visible: childStatus.value[childId as number],
      hoverinfo: 'x+y+name',
      showlegend: false,
    })
  })

  // Handle overlay if provided
  if (props.overlayData && props.overlayConfig) {
    const transform = props.overlayConfig.transform || ((val: number) => val)
    traces.push({
      x: props.overlayData?.x.map((ts: string) => new Date(ts)) || [],
      y: props.overlayData?.y.map(transform) || [],
      type: 'scattergl',
      mode: showDots.value ? 'lines+markers' : 'lines',
      marker: { size: 3 },
      name: props.overlayLabel || 'Overlay',
      line: { color: isDark.value ? '#ffffff' : props.overlayConfig.color || '#000', width: 3 },
      visible: true,
      hoverinfo: 'x+y+name',
      showlegend: false,
      yaxis: 'y2',
    })
    layout.yaxis2 = {
      fixedrange: false,
      title: { text: props.overlayConfig.yAxisLabel },
      overlaying: 'y',
      side: 'right',
      tickcolor: isDark.value ? '#c9c9c9' : '#545454',
      gridcolor: isDark.value ? '#404040' : '#e5e5e5',
      linecolor: isDark.value ? '#c9c9c9' : '#545454',
    }
  }
  // this should use .react, but leads to a lot of scenarios where the plot is not rendered at all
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
  [
    singlePointHover,
    showDots,
    () => props.childrenData,
    () => props.overlayData,
    isLoading,
    isDark,
  ],
  () => {
    //console.log('rendering plotly', isLoading.value, !!props.childrenData)
    if (!isLoading.value && !!props.childrenData) renderPlotly()
    currentZoomRange.value = { start: null, end: null }
  },
  { immediate: true, flush: 'post' },
)

// eslint-disable-next-line @typescript-eslint/no-unused-vars
function selectStart(id: number, _: MouseEvent) {
  // Toggle immediately and set drag‑select mode
  selectChildMode.value = !childStatus.value[id]
  childStatus.value[id] = selectChildMode.value
  renderPlotly()
}

function selectHover(id: number) {
  if (selectChildMode.value === null) return
  childStatus.value[id] = selectChildMode.value
  renderPlotly()
}

function isolate(id: number) {
  Object.keys(childStatus.value).forEach((k) => (childStatus.value[+k] = false))
  childStatus.value[id] = true
  renderPlotly()
}

function showAll() {
  Object.keys(childStatus.value).forEach((k) => (childStatus.value[+k] = true))
  renderPlotly()
}

onMounted(() => {
  window.addEventListener('mouseup', () => {
    selectChildMode.value = null
  })
})

onUnmounted(() => {
  window.removeEventListener('mouseup', () => {
    selectChildMode.value = null
  })
})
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

      <ul v-if="children.length > 0" class="bordered h-full flex flex-col gap-.5 bg-background p-4">
        <PlotChartListItem
          v-for="(child, index) in children"
          :key="child.id"
          :id="child.id as number"
          :label="child.label"
          :isActive="childStatus[child.id as number]"
          :color="colorPalette[isNaN(child.id as number) ? index : (child.id as number) - 1]"
          :get-navigation-url="getNavigationUrl"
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
