<script setup lang="ts">
import { computed } from 'vue'
import SwitchView from '@/features/switch-view/SwitchView.vue'
import { Breadcrumbs } from '@/features/breadcrumbs'
import ButtonGrid from '@/features/button-grid/ButtonGrid.vue'

import { ref } from 'vue'

const isSidebarOpen = ref(true)

// const start = ref<Date | null>(null)
// const end = ref<Date | null>(null)

// const rangeLength = computed(() => {
//   if (!start.value || !end.value) return 0
//   return dayjs(end.value).diff(dayjs(start.value), 'day') + 1
// })

// function shift(days: number) {
//   if (!start.value || !end.value) return
//   const newStart = dayjs(start.value).add(days, 'day').toDate()
//   const newEnd = dayjs(end.value).add(days, 'day').toDate()
//   start.value = newStart
//   end.value = newEnd
// }

const strings = computed(() =>
  Array.from({ length: 6 }, (_, i) => ({ label: `${i + 1}`, id: i + 1 })),
)
const pbus = computed(() =>
  Array.from({ length: 28 }, (_, i) => ({ label: `${i + 1}`, id: i + 1 })),
)

// const stringId = computed(() => Number(route.params.stringId))
const stringId = ref<number>(1)
// const { trends, isLoading } = useStringDetailedTrends(stringId)

// const availableMesures = ['temp', 'soc', 'voltage', 'current', 'power'] as const
// type Measure = (typeof availableMesures)[number]
// const measure1 = ref<Measure>('temp')
// const measure2 = ref<Measure | null>(null)
// const availableMeasures1 = computed(() => availableMesures.filter((m) => m !== measure2.value))
// const availableMeasures2 = computed(() => availableMesures.filter((m) => m !== measure1.value))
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

// onMounted(() => {
//   plotChart()
// })

// const pbuPalette = [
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
// ]
</script>
<template>
  <Breadcrumbs />
  <div class="max-h-full flex flex-grow flex-col overflow-hidden pb-8">
    <NavBar>
      <div><DateRangePicker :maxRange="15" /></div>
      <div>measures</div>
      <div>options<Switch /></div>
      <SwitchView
        class="ml-auto"
        :views="{ 'table-view': 'table', 'trend-view': 'trend', 'plot-view': 'plot' }"
      />
    </NavBar>
    <FlexLayout class="contained flex-grow gap-4 pt-8">
      <div class="h-full w-full flex overflow-hidden">
        <aside
          :class="['transition-all duration-300 ease-in-out gap-4', isSidebarOpen ? 'w-64' : 'w-0']"
        >
          <div v-if="isSidebarOpen">
            <div class="bordered min-h-[169px] flex flex-col gap-4 px-8 pb-7 pt-3">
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

            <div class="bordered flex flex-col gap-4 px-8 pb-7 pt-3">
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
          class="relative z-10 h-full w-3 bg-eos-greenery/40 text-black transition hover:bg-eos-greenery/80"
        >
          <span class="block whitespace-nowrap text-xs font-bold -rotate-90">
            <Icon
              name="chevron"
              class="h-2 w-2 transition-all"
              :class="isSidebarOpen && 'rotate-180'"
            />
          </span>
        </button>

        <!-- Main Content -->
        <main class="flex flex-1 overflow-auto bg-white">
          <div class="flex-grow">
            <!-- <div id="plotly-container" class="h-full w-full"></div> -->
            <PlotlyVsEcharts />
          </div>
          <!-- <div>
            <ul class="bordered flex flex-col gap-1 p-4">
              <li v-for="pbu in pbus" :key="pbu.id" class="flex items-center gap-3">
                <div
                  class="h-2 w-10 rounded"
                  :style="{ backgroundColor: pbuPalette[Number(pbu.label) - 1] }"
                ></div>
                <div>PBU {{ pbu.label }}</div>
              </li>
            </ul>
          </div> -->
        </main>
      </div>
    </FlexLayout>
  </div>
</template>
