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
  colorPalette?: string[]

  // Chart customization
  yAxisRangeMode?: 'tozero' | 'normal' | 'nonnegative'

  // Navigation: function to generate navigation URL for a child item
  getNavigationUrl?: (childId: number | string) => string | undefined
}

const props = withDefaults(defineProps<Props>(), {
  colorPalette: () => [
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
  yAxisRangeMode: 'tozero',
  isLoadingOverlay: false,
})

const { isDark } = useDarkMode()
const { singlePointHover, showDots } = usePlotSwitchesUrlSync()

const isLoading = computed(
  () => props.isLoadingChildren || (!!props.overlayData && !!props.isLoadingOverlay),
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
let mouseupHandler: ((this: Window, ev: MouseEvent) => void) | null = null

// Plot lifecycle state
const isPlotted = ref(false)
const dataVersion = ref(0)
const lastTraceCount = ref(0)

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

const buildPlotSpec = () => {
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
    uirevision: dataVersion.value,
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
      line: { color: props.colorPalette[pos] || '#000', width: 2 },
      marker: { size: 3 },
      visible: childStatus.value[childId as number],
      hoverinfo: 'x+y+name',
      showlegend: false,
      uid: String(props.children[pos]?.id ?? childId),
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
      line: { color: props.overlayConfig.color || '#000', width: 3 },
      visible: true,
      hoverinfo: 'x+y+name',
      showlegend: false,
      yaxis: 'y2',
      uid: 'overlay',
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
  return { traces, layout }
}

const plotConfig: Partial<Plotly.Config> = {
  responsive: true,
  displayModeBar: true,
  displaylogo: false,
  showTips: false,
}

const doNewPlot = async () => {
  await nextTick()
  const el = plotlyContainerRef.value
  if (!el) return
  const rect = el.getBoundingClientRect()
  if (rect.width === 0 || rect.height === 0) {
    requestAnimationFrame(doNewPlot)
    return
  }
  const { traces, layout } = buildPlotSpec()
  await Plotly.newPlot(el, traces, layout, plotConfig)
  isPlotted.value = true
  lastTraceCount.value = traces.length
  // @ts-expect-error Plotly emits on the element
  el.on?.('plotly_relayout', (ev: Record<string, unknown>) => {
    const xr = ev['xaxis.range'] || (ev['xaxis.range[0]'] && [ev['xaxis.range[0]'], ev['xaxis.range[1]']])
    if (xr && Array.isArray(xr) && xr[0] && xr[1]) {
      currentZoomRange.value = { start: new Date(xr[0]), end: new Date(xr[1]) }
    }
  })
}

const doReact = async () => {
  if (!isPlotted.value) return doNewPlot()
  await nextTick()
  const el = plotlyContainerRef.value
  if (!el) return
  const rect = el.getBoundingClientRect()
  if (rect.width === 0 || rect.height === 0) {
    requestAnimationFrame(doReact)
    return
  }
  const { traces, layout } = buildPlotSpec()
  await Plotly.react(el, traces, layout, plotConfig)
  lastTraceCount.value = traces.length
}

// Data changes -> newPlot
watch(
  [() => props.childrenData, () => props.overlayData, isLoading],
  async () => {
    if (isLoading.value || !props.childrenData) return
    dataVersion.value++
    await doNewPlot()
    const el = plotlyContainerRef.value
    if (el && currentZoomRange.value.start && currentZoomRange.value.end) {
      await Plotly.relayout(
        el,
        { 'xaxis.range': [currentZoomRange.value.start, currentZoomRange.value.end] } as unknown as Partial<Plotly.Layout>,
      )
    }
  },
  { immediate: true, flush: 'post' },
)

// Visual toggles -> restyle/relayout or react
watch(showDots, async () => {
  const el = plotlyContainerRef.value
  if (!el || !isPlotted.value) return
  try {
    const mode = showDots.value ? 'lines+markers' : 'lines'
    const markerSize = showDots.value ? 3 : 0
    const idx = Array.from({ length: lastTraceCount.value }, (_, i) => i)
    await Plotly.restyle(el, { mode, 'marker.size': markerSize }, idx)
  } catch {
    await doReact()
  }
})

watch(singlePointHover, async () => {
  const el = plotlyContainerRef.value
  if (!el || !isPlotted.value) return
  try {
    await Plotly.relayout(el, { hovermode: singlePointHover.value ? 'closest' : 'x unified' })
  } catch {
    await doReact()
  }
})

watch(isDark, async () => {
  const el = plotlyContainerRef.value
  if (!el || !isPlotted.value) return
  const dark = isDark.value
  try {
    await Plotly.relayout(el, {
      plot_bgcolor: dark ? '#353331' : '#ffffff',
      paper_bgcolor: dark ? '#353331' : '#ffffff',
      'xaxis.tickcolor': dark ? '#c9c9c9' : '#545454',
      'xaxis.gridcolor': dark ? '#404040' : '#e5e5e5',
      'xaxis.linecolor': dark ? '#c9c9c9' : '#545454',
      'yaxis.tickcolor': dark ? '#c9c9c9' : '#545454',
      'yaxis.gridcolor': dark ? '#404040' : '#e5e5e5',
      'yaxis.linecolor': dark ? '#c9c9c9' : '#545454',
      ...(props.overlayData && props.overlayConfig
        ? {
            'yaxis2.tickcolor': dark ? '#c9c9c9' : '#545454',
            'yaxis2.gridcolor': dark ? '#404040' : '#e5e5e5',
            'yaxis2.linecolor': dark ? '#c9c9c9' : '#545454',
          }
        : {}),
    } as unknown as Partial<Plotly.Layout>)
  } catch {
    await doReact()
  }
})

// Axis/label props tweaks via relayout/restyle
watch(
  () => props.yAxisRangeMode,
  async (mode) => {
    const el = plotlyContainerRef.value
    if (!el || !isPlotted.value) return
    try {
      await Plotly.relayout(el, { 'yaxis.rangemode': mode } as unknown as Partial<Plotly.Layout>)
    } catch {
      await doReact()
    }
  },
)

watch(
  () => props.measureLabel,
  async (label) => {
    const el = plotlyContainerRef.value
    if (!el || !isPlotted.value) return
    try {
      await Plotly.relayout(el, { 'yaxis.title.text': label } as unknown as Partial<Plotly.Layout>)
    } catch {
      await doReact()
    }
  },
)

watch(
  () => props.overlayConfig?.yAxisLabel,
  async (label) => {
    const el = plotlyContainerRef.value
    if (!el || !isPlotted.value || !props.overlayData || !props.overlayConfig) return
    try {
      await Plotly.relayout(el, { 'yaxis2.title.text': label } as unknown as Partial<Plotly.Layout>)
    } catch {
      await doReact()
    }
  },
)

watch(
  () => props.overlayConfig?.color,
  async (color) => {
    const el = plotlyContainerRef.value
    if (!el || !isPlotted.value || !props.overlayData || !props.overlayConfig) return
    const overlayIndex = props.children.length
    try {
      await Plotly.restyle(el, { 'line.color': color ?? '#000' }, [overlayIndex])
    } catch {
      await doReact()
    }
  },
)

watch(
  () => props.overlayLabel,
  async (name) => {
    const el = plotlyContainerRef.value
    if (!el || !isPlotted.value || !props.overlayData) return
    const overlayIndex = props.children.length
    try {
      await Plotly.restyle(el, { name: name ?? 'Overlay' }, [overlayIndex])
    } catch {
      await doReact()
    }
  },
)

watch(
  () => props.colorPalette,
  async (palette) => {
    const el = plotlyContainerRef.value
    if (!el || !isPlotted.value || !props.childrenData) return
    try {
      const colors = props.children.map((_, i) => palette?.[i] || '#000')
      const indices = colors.map((_, i) => i)
      await Plotly.restyle(el, { 'line.color': colors }, indices)
    } catch {
      await doReact()
    }
  },
)

// eslint-disable-next-line @typescript-eslint/no-unused-vars
function selectStart(id: number, _: MouseEvent) {
  // Toggle immediately and set drag‑select mode
  selectChildMode.value = !childStatus.value[id]
  childStatus.value[id] = selectChildMode.value
  const el = plotlyContainerRef.value
  if (!el) return
  const index = props.children.findIndex((c) => (c.id as number) === id)
  if (index >= 0) {
    Plotly.restyle(el, { visible: childStatus.value[id] }, [index])
  }
}

function selectHover(id: number) {
  if (selectChildMode.value === null) return
  childStatus.value[id] = selectChildMode.value
  const el = plotlyContainerRef.value
  if (!el) return
  const index = props.children.findIndex((c) => (c.id as number) === id)
  if (index >= 0) {
    Plotly.restyle(el, { visible: childStatus.value[id] }, [index])
  }
}

function isolate(id: number) {
  Object.keys(childStatus.value).forEach((k) => (childStatus.value[+k] = false))
  childStatus.value[id] = true
  const el = plotlyContainerRef.value
  if (!el) return
  const vis = props.children.map((c) => (c.id as number) === id)
  const indices = Array.from({ length: vis.length }, (_, i) => i)
  Plotly.restyle(
    el,
    ({ visible: vis } as unknown) as Partial<Plotly.PlotData>,
    indices,
  )
}

function showAll() {
  Object.keys(childStatus.value).forEach((k) => (childStatus.value[+k] = true))
  const el = plotlyContainerRef.value
  if (!el) return
  const vis = props.children.map(() => true)
  const indices = Array.from({ length: vis.length }, (_, i) => i)
  Plotly.restyle(
    el,
    ({ visible: vis } as unknown) as Partial<Plotly.PlotData>,
    indices,
  )
}

onMounted(() => {
  mouseupHandler = () => {
    selectChildMode.value = null
  }
  window.addEventListener('mouseup', mouseupHandler)
})

onUnmounted(() => {
  if (mouseupHandler) {
    window.removeEventListener('mouseup', mouseupHandler)
    mouseupHandler = null
  }
  const el = plotlyContainerRef.value
  if (el) {
    Plotly.purge(el)
  }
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

      <ul class="bordered h-full flex flex-col gap-.5 bg-background p-4">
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
