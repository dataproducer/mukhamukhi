<script setup lang="ts">
import dayjs from 'dayjs'
import { computed, ref } from 'vue'

import { useBreadcrumbsStore } from '@/stores/useBreadcrumbsStore'
import DateRange from '@/features/date-range/DateRange.vue'
import { SwitchView, useSwitchView, type View } from '@/features/switch-view'

import { useStringList, type StringListItem } from '@/api'

import ButtonGrid from '@/features/button-grid/ButtonGrid.vue'
import { useRouter, useRoute } from 'vue-router'

import {
  usePlotDateUrlSync,
  usePlotMeasuresUrlSync,
  usePlotSwitchesUrlSync,
} from '@/features/plots/hooks'

// const labels = {
//   temp: 'Temperature',
//   soc: 'SoC',
//   voltage: 'Voltage',
//   current: 'Current',
//   power: 'Power',
// }

const router = useRouter()
const route = useRoute()

const { view } = useSwitchView()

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
const { measure1, overlay, availableMeasures, overlayOptions } = usePlotMeasuresUrlSync()

console.log('availableMeasures:', availableMeasures)

const availableMeasures1 = computed(() => {
  const filtered = availableMeasures.filter((m) => m.value === null || m.value !== overlay.value)
  console.log('availableMeasures1 (filtered):', filtered)
  return filtered
})

const overlayOptionsForSelect = computed(
  () =>
    overlayOptions.map((option) => ({
      label: option.label,
      value: option.value,
    })) as { label: string; value: string | null }[],
)

// const availableMeasures2 = computed(() => {
//   return [
//     { label: 'No Measure', value: null },
//     ...availableMeasures.filter((m) => m.value === null || m.value !== measure1.value),
//   ]
// })

// CHART OPTIONS
const { singlePointHover, showDots } = usePlotSwitchesUrlSync()

const store = useBreadcrumbsStore()
const stringId = computed(
  () =>
    Number(
      Array.isArray(route.params.stringId) ? route.params.stringId[0] : route.params.stringId,
    ) || 0,
)
const pbuId = computed(
  () => Number(Array.isArray(route.params.pbuId) ? route.params.pbuId[0] : route.params.pbuId) || 0,
)

const groupId = computed(() => store.levelIds.group)

const { data: stringList } = useStringList(groupId)

const strings = computed(
  () =>
    stringList?.value?.map((item: StringListItem) => ({
      label: item.string_id.toString(),
      id: item.string_id,
    })) || Array.from({ length: 6 }, (_, i) => ({ label: `${i + 1}`, id: i + 1 })),
)
const pbus = computed(() =>
  Array.from({ length: 28 }, (_, i) => ({ label: `${i + 1}`, id: i + 1 })),
)

const parentMap = {
  pbu: 'string',
  string: 'group',
} as const

type Level = keyof typeof parentMap

const handleButtonClick = (value: number, level: Level) => {
  const updatedParams = { ...route.params }
  const parameter = level === 'string' ? 'stringId' : 'pbuId'

  if (route.name === level && route.params[parameter] === value.toString()) {
    const parentLevel = parentMap[level]
    const parentId = store.levelIds[parentLevel]
    if (parentId) {
      router.push({
        name: parentLevel,
        params: { [`${parentLevel}Id`]: parentId },
        query: route.query,
      })
    }
  } else {
    updatedParams[parameter] = value.toString()
    router.push({ name: level, params: updatedParams, query: route.query })
  }
}

const rangeButtonClass =
  'bordered rouned w-9 flex  items-center justify-center gap-2 rounded text-gray-500 disabled:opacity-30 text-foreground bg-background  transition-colors'
</script>
<template>
  <NavBar class="z-10">
    <template v-if="view !== 'plot'"><DateRange /> </template>
    <div class="flex gap-4" v-else>
      <div class="flex gap-1">
        <button
          @click="dateRangeShift(-dateRangeLength)"
          :class="rangeButtonClass"
          :disabled="start === null || end === null"
        >
          <ChevronIcon class="w-3 text-foreground -rotate-90" />
        </button>
        <DateRangePicker
          :maxRange="2"
          v-model:start="start"
          v-model:end="end"
          :maxDate="new Date()"
          :single48h="true"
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
        <Select :options="overlayOptionsForSelect" v-model="overlay" label="Overlay" />
      </div>

      <div class="flex gap-4">
        <Switch v-model:checked="showDots"> Show Dots</Switch>
        <Switch v-model:checked="singlePointHover"> Single Point Hover</Switch>
      </div>
    </div>
    <SwitchView
      :views="
        [
          ...(!pbuId ? ['table', 'trend'] : []),
          'trend',
          ...(stringId && !pbuId ? ['plot'] : []),
        ] as View[]
      "
    />
  </NavBar>
  <div class="contained h-full w-full flex overflow-hidden pt-8">
    <aside
      :class="[
        'transition-all duration-300 ease-in-out gap-4',
        isSidebarOpen ? 'w-[229px] mr-6' : 'w-0',
      ]"
    >
      <div v-if="isSidebarOpen">
        <div class="flex flex-none flex-col gap-4">
          <div class="bordered min-h-[169px] flex flex-col gap-4 px-8 pb-7 pt-3">
            <h3 class="text-xl font-bold">Strings</h3>
            <ButtonGrid
              :list="strings"
              :buttonCount="6"
              :columns="3"
              v-model="stringId"
              @button-clicked="(id) => handleButtonClick(id, 'string')"
            />
          </div>

          <div class="bordered flex flex-col gap-4 px-8 pb-7 pt-3">
            <h3 class="text-xl font-bold">PBUs</h3>
            <ButtonGrid
              :list="pbus"
              :columns="4"
              v-model="pbuId"
              :disabled="!stringId"
              @button-clicked="(id) => handleButtonClick(id, 'pbu')"
            />
          </div>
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

    <FlexLayout class="ml-8 flex-grow gap-4" horizontal>
      <RouterView />
    </FlexLayout>
  </div>
</template>
