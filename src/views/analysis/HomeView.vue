<script setup lang="ts">
import { ref } from 'vue'
import { useRoute } from 'vue-router'
import { useBreadcrumbsStore } from '@/features/breadcrumbs'
import DateRange from '@/features/date-range/DateRange.vue'
import SwitchView from '@/features/switch-view/SwitchView.vue'
import { useDataTable } from '@/components/DataTable'
import sampleRecords from '@/assets/sample-records.json'

import { useSystemsView } from '@/features/analysis/useSystemsView'
import {
  SystemsCard,
  BlocksCard,
  GlobalEnergyCard,
  AverageDurationCard,
  SocCard,
} from '@/features/cards'

const { data, isLoading } = useSystemsView()

const route = useRoute()

const { updateBreadcrumbs } = useBreadcrumbsStore()
updateBreadcrumbs({ label: 'Analysis Home', url: '/analysis' })

// const cards = ref<(Card | [Card, Card])[]>([
//   {
//     title: 'Systems',
//     value: 185,
//     stats: [{ label: '128 Customers', bulletClass: 'bg-green-100 h-4' }],
//   },
//   {
//     title: 'Blocks',
//     value: 6523,
//     stats: [
//       { label: '128 Customers', bulletClass: 'bg-green-100 h-4' },
//       { label: '3 charging', bulletClass: 'bg-yellow-100 h-4' },
//     ],
//   },
//   [
//     {
//       title: 'Global Energy',
//       value: 6523,
//       unit: 'kWh',
//       toggle: {
//         label: 'Charging',
//         buttonClass: 'bg-yellow-100',
//         icon: 'ArrowIcon',
//         iconClass: 'rotate-90',
//       },
//       stats: [
//         {
//           label: '182 global run-time hours',
//           bulletClass: 'bg-yellow-100 h-4',
//           icon: 'arrow',
//           iconClass: 'rotate-90',
//         },
//       ],
//     },
//     {
//       title: 'Global Energy',
//       value: 300,
//       unit: 'kWh',
//       toggle: {
//         label: 'Discharging',
//         buttonClass: 'bg-green-100',
//         icon: 'arrow',
//         iconClass: '-rotate-90',
//       },
//       stats: [
//         {
//           label: 'MISSING THIS LABEL',
//           bulletClass: 'bg-green-100 h-4',
//           icon: 'ArrowIcon',
//           iconClass: '-rotate-90',
//         },
//       ],
//     },
//   ],
//   {
//     title: 'Average Discharge Duration',
//     value: 352,
//     stats: [
//       { label: '18% 4-6 hours', bulletClass: 'bg-eos-greenery h-4' },
//       { label: '36% 6-10 hours', bulletClass: 'bg-clover h-4' },
//       { label: '26% 10+ hours', bulletClass: 'bg-eos-forest h-4' },
//     ],
//     chart: {
//       component: 'donut-chart',
//       series: [20, 18, 36, 26],
//       labels: ['< 4 hours', '4-6 hours', '6-10 hours', '10+ hours'],
//     },
//   },
//   {
//     title: 'SoC',
//     value: 64,
//     unit: '%',
//     stats: [
//       { label: '32% min', bulletClass: 'bg-blue-100 h-4' },
//       { label: '82% max', bulletClass: 'bg-green-100 h-4' },
//     ],
//   },
// ])
const headers = [
  { key: 'systemName', label: 'System Name', sortByKey: 'systemName', colgroup: 'w-[15%]' },
  { key: 'inverters', label: 'Customer Name', sortByKey: 'customerName', colgroup: 'w-[15%]' },
  { key: 'block', label: 'Blocks', sortByKey: 'blocks', colgroup: 'w-[15%]' },
  { key: 'totalEnergy', label: 'Total Energy', sortByKey: 'status', colgroup: 'w-[15%]' },
  { key: 'averageDuration', label: 'Average Duration', sortByKey: 'voltage', colgroup: 'w-[15%]' },
  { key: 'soc', label: 'SoC', sortByKey: 'soc', colgroup: 'w-[15%]' },
  { key: 'status', label: 'Status', sortByKey: 'status', colgroup: 'w-[15%]' },
]
const { setFilter, filteredRecords, resetFilter } = useDataTable(ref(sampleRecords))
</script>
<template>
  <NavBar>
    <DateRange /> <SwitchView :views="{ 'table-view': 'table', 'plot-view': 'plot' }" />
  </NavBar>
  <div class="contained max-h-full flex flex-grow flex-col items-start overflow-hidden pt-7">
    <div class="w-full flex gap-4">
      <SystemsCard
        :systems="data?.system_count"
        :customers="data?.customer_count"
        :isLoading="isLoading"
        class="flex-grow"
      />
      <BlocksCard
        :blocks="data?.block_count"
        :a="data?.system_count"
        :b="data?.customer_count"
        :isLoading="isLoading"
        class="flex-grow"
      />
      <GlobalEnergyCard
        :charging="data?.global_charge_energy"
        :discharging="data?.global_discharge_energy"
        :globalRuntime="data?.global_run_time_hours"
        :isLoading="isLoading"
        class="flex-grow"
      />
      <AverageDurationCard
        :averageDuration="data?.average_discharge_duration"
        :lessThan4="data?.discharge_percentage_less_4"
        :between4And6="data?.discharge_percentage_between_4_6"
        :between6And10="data?.discharge_percentage_between_6_10"
        :greaterThan10="data?.discharge_percentage_greater_10"
        :isLoading="isLoading"
        class="flex-grow"
      />
      <SocCard
        :average="data?.average_soc"
        :min="data?.minimum_soc"
        :max="data?.maximum_soc"
        :isLoading="isLoading"
        class="flex-grow"
      />
      <!-- <ValueCard v-for="(card, ndx) in cards" :key="ndx" :card="card" size="sm" class="flex-grow" /> -->
    </div>

    <div class="mt-9 w-full flex flex-grow flex-col overflow-hidden">
      <div>
        <DataTableFilter @filter="setFilter" @reset="resetFilter" />
      </div>
      <div class="mt-6 flex-grow overflow-hidden">
        <div class="h-full overflow-auto">
          <DataTable
            :data="filteredRecords"
            :headers="headers"
            itemKey="systemName"
            class="border-[.5px] border-border"
          >
            <template #systemName="{ rowData }">
              <td>
                <router-link :to="`${route.path}/${rowData.id}`" class="font-bold">{{
                  rowData.customerName
                }}</router-link>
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
          </DataTable>
        </div>
      </div>
      <div class="mt-6 text-right">
        <DataTablePagination :page="4" :total="6054" :per-page="20" />
      </div>
    </div>
  </div>
</template>
