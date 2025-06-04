<script setup lang="ts">
import { computed, ref, nextTick, onMounted, watch } from 'vue'
import SwitchView from '@/features/switch-view/SwitchView.vue'
import { Breadcrumbs } from '@/features/breadcrumbs'
import ButtonGrid from '@/features/button-grid/ButtonGrid.vue'
import dayjs from 'dayjs'
import Plotly from 'plotly.js-dist'
import type { Data } from 'plotly.js'
import { usePlotDateUrlSync } from './hooks/usePlotDateUrlSync'
import { usePlotMeasuresUrlSync } from './hooks/usePlotMeasuresUrlSync'
import { usePlotPbusUrlSync } from './hooks/usePlotPbusUrlSync'
import { usePlotSwitchesUrlSync } from './hooks/usePlotSwitchesUrlSync'

const isSidebarOpen = ref(true)

// RANGE OPTIONS
const { start, end } = usePlotDateUrlSync()

const dateRangeLength = computed(() => {
  if (!start.value || !end.value) return 0
  return dayjs(end.value).diff(dayjs(start.value), 'day') + 1
})

function dateRangeShift(days: number) {
  if (!start.value || !end.value) return
  const newStart = dayjs(start.value).add(days, 'day').toDate()
  const newEnd = dayjs(end.value).add(days, 'day').toDate()
  start.value = newStart
  end.value = newEnd
}

// MEASURES OPTIONS
const { measure1, measure2, availableMeasures } = usePlotMeasuresUrlSync()

const availableMeasures1 = computed(() => {
  return availableMeasures.filter((m) => m.value === null || m.value !== measure2.value)
})

const availableMeasures2 = computed(() => {
  return availableMeasures.filter((m) => m.value === null || m.value !== measure1.value)
})

// CHART OPTIONS
const { overlayStringCurrent, singlePointHover } = usePlotSwitchesUrlSync()

const strings = computed(() =>
  Array.from({ length: 6 }, (_, i) => ({ label: `${i + 1}`, id: i + 1 })),
)
const pbus = computed(() =>
  Array.from({ length: 28 }, (_, i) => ({ label: `${i + 1}`, id: i + 1 })),
)

// const stringId = computed(() => Number(route.params.stringId))
const stringId = ref<number>(1)
// const { trends, isLoading } = useStringDetailedTrends(stringId)

// const getTraces = (data: TrendGroupData[]) => {
//   if (!data) return []
//   const traces = []
//   for (const metric of props.metrics) {
//     for (const group of data) {
//       const isVisible =
//         trendStore.selectedMetrics.includes(metric) &&
//         trendStore.selectedGroups.includes(group.groupId)

//       traces.push({
//         type: 'scatter3d',
//         mode: 'lines',
//         name: `${group.groupName} - ${metric}`,
//         x: group.values.map((v) => v.date),
//         y: Array(group.values.length).fill(group.groupName),
//         z: group.values.map((v) => v[metric as keyof TrendDataPoint]),
//         line: {
//           width: 4,
//           color: metric.includes('avg') ? greenery : metric.includes('min') ? forest : pear,
//         },
//         opacity: isVisible ? 1 : 0.001,
//         showlegend: true,
//       })
//     }
//   }
//   return traces as Partial<Plotly.PlotData>[]
// }

// const plotChart = () => {
//   Plotly.newPlot('plotly-container', getTraces(props.series), layout.value, {
//     displayModeBar: false,
//   }).then(() => {
//     const el = document.getElementById('plotly-container') as Plotly.PlotlyHTMLElement
//     if (el) {
//       // eslint-disable-next-line @typescript-eslint/no-explicit-any
//       el.on('plotly_relayout', (eventData: any) => {
//         if (eventData['scene.camera']) {
//           savedCamera = eventData['scene.camera']
//         }
//       })
//     }
//   })
// }

// Simulate data: 29 series, hourly over 6,000 hours
const hours = [...Array(100).keys()].map((i) => new Date(Date.now() + i * 3600000))
const plotlyData: Array<{ name: string; values: [number, number | null][] }> = Array.from(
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

// Generate random data for String Current (29th element)
const stringCurrentData = hours.map((h) => [h.getTime(), Math.random() * 100])

// Track PBU status (on/off) locally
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

  // Always create all PBU traces
  plotlyData.forEach((d, i) => {
    const cleaned = d.values.filter(
      (v) =>
        Array.isArray(v) &&
        v.length === 2 &&
        typeof v[0] === 'number' &&
        typeof v[1] === 'number' &&
        !isNaN(v[1]),
    ) as [number, number][]
    let points = cleaned
    if (points.length === 1) {
      const [x, y] = points[0]
      points = [
        [x - 3600000, y],
        [x, y],
      ]
    }
    traces.push({
      x: points.map((v) => new Date(v[0])),
      y: points.map((v) => v[1]),
      type: 'scatter',
      mode: 'lines',
      name: d.name,
      line: { color: pbuPalette[i], width: 2 },
      visible: pbuStatus.value[i + 1] ? true : 'legendonly',
    })
  })

  // Always create String Current trace
  const cleaned = stringCurrentData.filter(
    (v) =>
      Array.isArray(v) &&
      v.length === 2 &&
      typeof v[0] === 'number' &&
      typeof v[1] === 'number' &&
      !isNaN(v[1]),
  ) as [number, number][]
  let points = cleaned
  if (points.length === 1) {
    const [x, y] = points[0]
    points = [
      [x - 3600000, y],
      [x, y],
    ]
  }
  traces.push({
    x: points.map((v) => new Date(v[0])),
    y: points.map((v) => v[1]),
    type: 'scatter',
    mode: 'lines',
    name: 'String Current',
    line: { color: 'black', width: 2 },
    visible: overlayStringCurrent.value ? true : 'legendonly',
  })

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

onMounted(() => {
  renderPlotly()
})

watch([start, end, singlePointHover, overlayStringCurrent], () => {
  renderPlotly()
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

const rangeButtonClass =
  'bordered rouned w-9 flex  items-center justify-center gap-2 rounded text-gray-500 disabled:opacity-30 text-foreground bg-background  transition-colors'
</script>
<template>
  <Breadcrumbs />
  <div class="max-h-full flex flex-grow flex-col overflow-hidden pb-8">
    <NavBar class="z-10 gap-4">
      <div class="flex gap-1">
        <button
          @click="dateRangeShift(-dateRangeLength)"
          :class="rangeButtonClass"
          :disabled="start === null || end === null"
        >
          <ChevronIcon class="w-3 text-foreground -rotate-90" />
        </button>
        <DateRangePicker
          :maxRange="15"
          v-model:start="start"
          v-model:end="end"
          :maxDate="new Date()"
        />
        <button
          @click="dateRangeShift(dateRangeLength)"
          :class="rangeButtonClass"
          :disabled="start === null || end === null"
        >
          <ChevronIcon class="w-3 rotate-90 text-foreground" />
        </button>
      </div>
      <div class="flex gap-2">
        <Select :options="availableMeasures1" v-model="measure1" label="Measure 1" />
        <Select :options="availableMeasures2" v-model="measure2" label="Measure 2" />
      </div>

      <div class="flex gap-4">
        <Switch v-model:checked="overlayStringCurrent"> Overlay String Current</Switch>
        <Switch v-model:checked="singlePointHover"> Single Point Hover</Switch>
      </div>
      <SwitchView
        class="ml-auto"
        :views="{ 'table-view': 'table', 'trend-view': 'trend', 'plot-view': 'plot' }"
      />
    </NavBar>
    <FlexLayout class="contained flex-grow gap-4 pt-8">
      <div class="h-full w-full flex overflow-hidden">
        <aside
          :class="[
            'transition-all duration-300 ease-in-out gap-4',
            isSidebarOpen ? 'w-[229px] mr-6' : 'w-0',
          ]"
        >
          <div v-if="isSidebarOpen">
            <div class="bordered min-h-[169px] flex flex-col gap-4 px-6 pb-6 pt-4">
              <h3 class="text-xl font-bold">Strings</h3>
              <ButtonGrid
                :list="strings"
                :buttonCount="6"
                :columns="3"
                parameter="stringId"
                level="string"
                :resets="['pbu']"
                custom-behavior
              />
            </div>

            <div class="bordered mt-6 flex flex-col gap-4 px-6 pb-6 pt-4">
              <h3 class="text-xl font-bold">PBUs</h3>
              <ButtonGrid
                :list="pbus"
                :columns="4"
                level="pbu"
                parameter="pbuId"
                :disabled="!stringId"
              />
            </div>
          </div>
        </aside>

        <!-- Vertical Toggle Button -->
        <button
          @click="isSidebarOpen = !isSidebarOpen"
          class="relative h-full w-3 bg-gray-200 text-black transition hover:bg-gray-100"
        >
          <span class="block whitespace-nowrap text-xs font-bold -rotate-90">
            <ChevronIcon class="h-2 w-2 transition-all" :class="!isSidebarOpen && 'rotate-180'" />
          </span>
        </button>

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
                class="flex cursor-pointer select-none items-center gap-3 transition-opacity"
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
      </div>
    </FlexLayout>
  </div>
</template>
