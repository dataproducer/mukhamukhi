<script setup lang="ts">
import { computed, ref, nextTick, onMounted, watch, type Ref } from 'vue'
import { useRoute } from 'vue-router'
import { useStringPlot, type } from '@/api/string/useStringPlot'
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
  isLoading,
} = useStringPlot(stringId, measures.measure1 as Ref)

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
window.addEventListener('mouseup', () => {
  selectPBUMode.value = null
})

// Update renderPlotly to use pbuStatus
const renderPlotly = async () => {
  await nextTick()
  const el = document.getElementById('plotly-container')
  if (!el) return
  const traces: Data[] = []

  traces.push({
    x: stringCurrent.value!.x.map((ts: string) => new Date(ts)),
    y: stringCurrent.value!.y,
    type: 'scatter',
    mode: 'lines',
    name: `String Current}`,
    line: { color: '#000', width: 3 },
    visible: overlayStringCurrent.value,
    hoverinfo: 'x+y+name',
    showlegend: false,
  })

  measure1.value.forEach((trace, pos) => {
    traces.push({
      x: trace.x.map((ts: string) => new Date(ts)),
      y: trace.y,
      type: 'scatter',
      mode: 'lines',
      name: `PBU ${trace.id}`,
      line: { color: pbuPalette[pos] || '#000', width: 2 },
      visible: pbuStatus.value[pos],
      hoverinfo: 'x+y+name',
      showlegend: false,
    })

    // x: stringCurrent?.value.x.map((ts: string) => new Date(ts)) || [],
    // y: stringCurrent?.value.y,
  })
  console.log(traces)

  Plotly.react(
    el,
    traces,
    {
      margin: { t: 30 },
      showlegend: false,
      xaxis: { type: 'date' },
      yaxis: { fixedrange: false },
      transition: { duration: 0, easing: 'linear' },
      hovermode: singlePointHover.value ? 'closest' : 'x unified',
    },
    {
      responsive: true,
      displayModeBar: false,
      displaylogo: false,
      showTips: false,
    },
  )
}

// onMounted(() => {
//   renderPlotly()
// })

watch([start, end, singlePointHover, overlayStringCurrent, measure1, isLoading], () => {
  if (!isLoading.value && measure1) renderPlotly()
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
    <div class="flex-grow">
      <div id="plotly-container" class="h-full w-full"></div>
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
