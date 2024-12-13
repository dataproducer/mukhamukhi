<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import { useBreadcrumbsStore } from '@/features/breadcrumbs'
import DateRange from '@/features/date-range/DateRange.vue'

import sampleRecords from '@/assets/sample-records.json'

import FullDataTable from '@/features/full-data-table/FullDataTable.vue'
import type { Card } from '@/components/ValueCard/types'

const route = useRoute()

const inverterId = computed(() => route.params.inverterId)

const { updateBreadcrumbs } = useBreadcrumbsStore()
updateBreadcrumbs({
  label: 'Inverter ' + inverterId.value,
  url: route.fullPath,
})

const cards = ref<(Card | [Card, Card])[]>([
  {
    title: 'Blocks',
    value: 185,
    stats: [
      { label: '37 charging', bulletClass: 'bg-yellow-100 h-4' },
      { label: '52 discharging', bulletClass: 'bg-green-100 h-4' },
      { label: '96 idle', bulletClass: 'bg-blue-100 h-4' },
    ],
  },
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
  <NavBar> <DateRange /></NavBar>
  <div class="contained max-h-full flex flex-grow flex-col items-start gap-9 overflow-hidden pt-7">
    <div class="w-full flex gap-4">
      <ValueCard v-for="card in cards" :key="card.title" :card="card" size="sm" class="flex-grow" />
    </div>

    <FullDataTable :data="sampleRecords" :headers="headers" itemKey="systemNasme">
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
  </div>
</template>
