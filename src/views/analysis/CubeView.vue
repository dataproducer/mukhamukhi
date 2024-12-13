<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import { useBreadcrumbsStore } from '@/features/breadcrumbs'

import DateRange from '@/features/date-range/DateRange.vue'
import { SwitchView } from '@/features/switch-view/'
import ButtonGrid from '@/features/button-grid/ButtonGrid.vue'

import FullDataTable from '@/features/full-data-table/FullDataTable.vue'

import sampleRecords from '@/assets/sample-records.json'

import type { Card } from '@/components/ValueCard/types'

const route = useRoute()
const blockId = computed(() => route.params.blockId)
const cube = computed(() => route.query.cube)
const string = computed(() => route.query.string)
const view = computed(() => route.query.view || 'table')

const { updateBreadcrumbs } = useBreadcrumbsStore()
updateBreadcrumbs({
  label: 'Block ' + blockId.value,
  url: route.fullPath,
})

const cards = ref<(Card | [Card, Card])[]>([
  {
    title: 'Temp',
    value: 94,
    unit: 'º',
    stats: [
      { label: '89 min', bulletClass: 'bg-green-100 h-4' },
      { label: '104 max', bulletClass: 'bg-yellow-100 h-4' },
    ],
  },
  [
    {
      title: 'Global Energy',
      value: 6523,
      unit: 'kWh',
      toggle: {
        label: 'Charging',
        buttonClass: 'bg-yellow-100',
        icon: 'ArrowIcon',
        iconClass: 'rotate-90',
      },
      stats: [
        {
          label: '182 global run-time hours',
          bulletClass: 'bg-yellow-100 h-4',
          icon: 'arrow',
          iconClass: 'rotate-90',
        },
      ],
    },
    {
      title: 'Global Energy',
      value: 300,
      unit: 'kWh',
      toggle: {
        label: 'Discharging',
        buttonClass: 'bg-green-100',
        icon: 'arrow',
        iconClass: '-rotate-90',
      },
      stats: [
        {
          label: 'MISSING THIS LABEL',
          bulletClass: 'bg-green-100 h-4',
          icon: 'ArrowIcon',
          iconClass: '-rotate-90',
        },
      ],
    },
  ],
  {
    title: 'Power',
    value: 6523,
    stats: [
      { label: '100 active', bulletClass: 'bg-green-100 h-4' },
      { label: '3 offline', bulletClass: 'bg-yellow-100 h-4' },
    ],
  },
  {
    title: 'SoC',
    value: 64,
    unit: '%',
    stats: [
      { label: '32% min', bulletClass: 'bg-blue-100 h-4' },
      { label: '82% max', bulletClass: 'bg-green-100 h-4' },
    ],
  },
  {
    title: 'Events',
    value: 122,
    stats: [
      { label: '100 faults', bulletClass: 'bg-yellow-100 h-4' },
      { label: '22 warnings', bulletClass: 'bg-red-100 h-4' },
    ],
  },
])

const headers = [
  { key: 'blocks', label: 'Block Name', sortByKey: 'blocks', colgroup: 'w-[15%]' },
  { key: 'strings', label: 'Strings', sortByKey: 'strings', colgroup: 'w-[15%]' },
  { key: 'soc', label: 'SoC', sortByKey: 'soc', colgroup: 'w-[15%]' },
  { key: 'averageDuration', label: 'Average Duration', sortByKey: 'voltage', colgroup: 'w-[15%]' },
  { key: 'totalEnergy', label: 'Total Energy', sortByKey: 'status', colgroup: 'w-[15%]' },
  { key: 'status', label: 'Status', sortByKey: 'status', colgroup: 'w-[15%]' },
]
</script>
<template>
  <NavBar
    ><DateRange /> <SwitchView :views="{ 'table-view': 'table', 'trend-view': 'trend' }"
  /></NavBar>
  <FlexLayout class="contained gap-6 pt-10" horizontal>
    <div class="flex flex-none flex-col gap-4">
      <div class="bordered flex flex-col gap-4 px-8 pb-7 pt-3">
        <h3 class="text-xl font-bold">Cubes</h3>
        <ButtonGrid :buttonCount="6" :columns="3" parameter="cube" :resets="['string', 'pbu']" />
      </div>

      <div class="bordered flex flex-col gap-4 px-8 pb-7 pt-3">
        <h3 class="text-xl font-bold">Strings</h3>
        <ButtonGrid
          :buttonCount="6"
          :columns="3"
          parameter="string"
          :disabled="!cube"
          :resets="['pbu']"
        />
      </div>

      <div class="bordered flex flex-col gap-4 px-8 pb-7 pt-3">
        <h3 class="text-xl font-bold">PBUs</h3>
        <ButtonGrid :buttonCount="28" :columns="4" parameter="pbu" :disabled="!string" />
      </div>
    </div>

    <FlexLayout class="flex-grow gap-4">
      <div class="h-[169px] w-full flex flex-none gap-4">
        <ValueCard
          v-for="(card, ndx) in cards"
          :key="ndx"
          :card="card"
          size="sm"
          class="flex-grow"
        />
      </div>

      <Transition name="fade">
        <LineChart class="mt-4 h-full" v-if="view === 'trend'" />
        <FullDataTable :data="sampleRecords" :headers="headers" itemKey="systemNasme" v-else>
          <template #blocks="{ rowData }">
            <td>
              <router-link :to="`${route.path}/${rowData.id}`" class="font-bold">
                Block {{ rowData.id }}</router-link
              >
            </td>
          </template>
          <template #totalEnergy="{ rowData }">
            <td>
              <div class="flex flex-col gap-2">
                <div
                  class="h-4 flex items-center gap-[10px] rounded bg-green-100 px-3 text-xs text-eos-forest"
                >
                  <ArrowIcon class="w-[10px] -rotate-90" /><span>{{ rowData.discharge }}</span>
                </div>
                <div class="h-4 flex items-center gap-2 rounded bg-yellow-100 px-3 text-xs">
                  <ArrowIcon class="w-[10px] rotate-90" /><span>{{ rowData.charge }}</span>
                </div>
              </div>
            </td>
          </template>
          <template #status="{ rowData }">
            <td>
              <div class="flex flex-col gap-2">
                <div
                  class="h-6 min-w-16 flex items-center gap-[10px] rounded px-3 text-xs"
                  :class="[
                    rowData.status === 'Active'
                      ? 'bg-green-100 text-green-800'
                      : 'bg-red-100 text-red-800',
                  ]"
                >
                  {{ rowData.status }}
                </div>
              </div>
            </td>
          </template>
          <template #soc="{ rowData }">
            <td>
              <span class="font-bold">{{ rowData.soc }}</span>
            </td>
          </template>
        </FullDataTable>
      </Transition>
    </FlexLayout>
  </FlexLayout>
</template>
