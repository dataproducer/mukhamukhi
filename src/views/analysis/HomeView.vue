<script setup lang="ts">
import { useRoute } from 'vue-router'
import { useBreadcrumbsStore } from '@/features/breadcrumbs'
import DateRange from '@/features/date-range/DateRange.vue'
import { SwitchView, useGetView } from '@/features/switch-view'

import { useFleetSummary, useFleetList } from '@/api'

import FullDataTable from '@/features/full-data-table/FullDataTable.vue'

import {
  SystemsCard,
  BlocksCard,
  GlobalEnergyCard,
  AverageDurationCard,
  SocCard,
} from '@/features/cards'

const { data: summary, isLoading: isSummaryLoading } = useFleetSummary()
const { data: list } = useFleetList()

const route = useRoute()

const { updateBreadcrumbs } = useBreadcrumbsStore()
updateBreadcrumbs({ label: 'Analysis Home', url: '/analysis' })
const { view } = useGetView('table')
const headers = [
  { key: 'customer_name', label: 'Customer Name', sortByKey: 'customer_name', colgroup: 'w-[15%]' },
  { key: 'system_name', label: 'System Name', sortByKey: 'system_name', colgroup: 'w-[15%]' },
  { key: 'no_of_blocks', label: 'Blocks', sortByKey: 'no_of_blocks', colgroup: 'w-[15%]' },

  { key: 'totalEnergy', label: 'Total Energy', sortByKey: 'discharge_energy', colgroup: 'w-[15%]' },
  {
    key: 'avg_duration',
    label: 'Average Duration',
    sortByKey: 'avg_duration',
    colgroup: 'w-[15%]',
  },
  { key: 'avg_soc', label: 'SoC', sortByKey: 'avg_soc', colgroup: 'w-[15%]' },
  { key: 'status', label: 'Status', sortByKey: 'status', colgroup: 'w-[15%]' },
]
</script>
<template>
  <NavBar
    ><DateRange /> <SwitchView :views="{ 'table-view': 'table', 'trend-view': 'trend' }"
  /></NavBar>
  <FlexLayout class="contained gap-9 pt-8">
    <div class="w-full flex gap-4">
      <SystemsCard
        :systems="summary?.system_count"
        :customers="summary?.customer_count"
        :isLoading="isSummaryLoading"
        size="sm"
        class="flex-1"
      />
      <BlocksCard
        :blocks="summary?.block_count"
        :charge="summary?.block_charge_count"
        :discharge="summary?.block_discharge_count"
        :isLoading="isSummaryLoading"
        size="sm"
        class="flex-1"
      />
      <GlobalEnergyCard
        :charging="summary?.global_charge_energy"
        :discharging="summary?.global_discharge_energy"
        :globalRuntime="summary?.global_run_time_hours"
        :isLoading="isSummaryLoading"
        size="sm"
        class="flex-1"
      />
      <AverageDurationCard
        :averageDuration="summary?.average_discharge_duration"
        :lessThan4="summary?.discharge_percentage_less_4"
        :between4And6="summary?.discharge_percentage_between_4_6"
        :between6And10="summary?.discharge_percentage_between_6_10"
        :greaterThan10="summary?.discharge_percentage_greater_10"
        :isLoading="isSummaryLoading"
        size="sm"
        class="flex-1"
      />
      <SocCard
        :average="summary?.average_soc"
        :min="summary?.minimum_soc"
        :max="summary?.maximum_soc"
        :isLoading="isSummaryLoading"
        size="sm"
        class="flex-1"
      />
      <!-- <ValueCard v-for="(card, ndx) in cards" :key="ndx" :card="card" size="sm" class="flex-grow" /> -->
    </div>
    <Transition name="fade">
      <LineChart class="h-full" v-if="view === 'trend'" />
      <FullDataTable :data="list || []" :headers="headers" itemKey="systemNasme" v-else>
        <template #customer_name="{ rowData }">
          <td>
            <router-link :to="`${route.path}/${rowData.customer_id}`" class="font-bold">
              {{ rowData.customer_name }}</router-link
            >
          </td>
        </template>
        <template #totalEnergy="{ rowData }">
          <td>
            <div class="flex flex-col gap-2">
              <div
                class="h-4 flex items-center gap-[10px] rounded bg-green-100 px-3 text-xs text-eos-forest"
              >
                <ArrowIcon class="w-[10px] -rotate-90" /><span
                  >{{ rowData.discharge_energy }} MWh</span
                >
              </div>
              <div class="h-4 flex items-center gap-2 rounded bg-yellow-100 px-3 text-xs">
                <ArrowIcon class="w-[10px] rotate-90" /><span>{{ rowData.charge_energy }} MWh</span>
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
                  rowData.status === 'online'
                    ? 'bg-green-100 text-green-800'
                    : 'bg-red-100 text-red-800',
                ]"
              >
                {{ rowData.status }}
              </div>
            </div>
          </td>
        </template>
        <template #avg_soc="{ rowData }">
          <td>
            <span class="font-bold">{{ Math.ceil(rowData.avg_soc) }}%</span>
          </td>
        </template>
      </FullDataTable>
    </Transition>
  </FlexLayout>
</template>
