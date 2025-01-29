<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'

import DateRange from '@/features/date-range/DateRange.vue'
import { SwitchView, useSwitchView } from '@/features/switch-view'

import { useCustomerSummary, useSystemsList, useCustomerTrends } from '@/api'

import {
  FullDataTable,
  MainCell,
  GlobalEnergyCell,
  type GlobalEnergyCellData,
  SocCell,
  AverageDurationCell,
} from '@/features/full-data-table/'

import {
  SystemsCard,
  StringsCard,
  GlobalEnergyCard,
  AverageDurationCard,
  SocCard,
} from '@/features/cards'

const route = useRoute()
const customerId = computed(() => Number(route.params.customerId))

const { view } = useSwitchView()

const { data: summary, isLoading: isSummaryLoading } = useCustomerSummary(customerId)
const { data: list } = useSystemsList(customerId)

const headers = [
  { key: 'system_name', label: 'System Name', sortByKey: 'system_name', colgroup: 'w-[15%]' },
  { key: 'no_of_inverters', label: 'Inverters', sortByKey: 'no_of_inverters', colgroup: 'w-[15%]' },
  { key: 'no_of_blocks', label: 'Blocks', sortByKey: 'no_of_blocks', colgroup: 'w-[15%]' },
  { key: 'totalEnergy', label: 'Total Energy', sortByKey: 'totalEnergy', colgroup: 'w-[15%]' },
  {
    key: 'avg_duration',
    label: 'Average Duration',
    sortByKey: 'averageDuration',
    colgroup: 'w-[15%]',
  },
  { key: 'avg_soc', label: 'SoC', sortByKey: 'avg_soc', colgroup: 'w-[15%]' },
  { key: 'status', label: 'Status', sortByKey: 'status', colgroup: 'w-[15%]' },
]

const { trends, isLoading: isTrendsLoading } = useCustomerTrends(customerId)
</script>
<template>
  <NavBar
    ><DateRange /> <SwitchView :views="{ 'table-view': 'table', 'trend-view': 'trend' }"
  /></NavBar>
  <FlexLayout class="contained flex-grow gap-9 pt-8">
    <div class="w-full flex gap-4 overflow-hidden">
      <SystemsCard
        :systems="summary?.system_count"
        :inverters="summary?.inverter_count"
        :isLoading="isSummaryLoading"
        size="sm"
        class="w-[20%] flex-1"
      />
      <StringsCard
        :strings="summary?.string_count"
        :active="summary?.string_active_count"
        :inactive="summary?.string_inactive_count"
        :isLoading="isSummaryLoading"
        size="sm"
        class="w-[20%] flex-1"
      />

      <GlobalEnergyCard
        :charging="summary?.global_charge_energy"
        :discharging="summary?.global_discharge_energy"
        :globalRuntime="summary?.global_run_time_hours"
        :isLoading="isSummaryLoading"
        size="sm"
        class="w-[20%] flex-1"
      />
      <AverageDurationCard
        :averageDuration="summary?.average_discharge_duration"
        :lessThan4="summary?.discharge_percentage_less_4"
        :between4And6="summary?.discharge_percentage_between_4_6"
        :between6And10="summary?.discharge_percentage_between_6_10"
        :greaterThan10="summary?.discharge_percentage_greater_10"
        :isLoading="isSummaryLoading"
        size="sm"
        class="w-[20%] flex-1"
      />
      <SocCard
        :average="summary?.average_soc"
        :min="summary?.minimum_soc"
        :max="summary?.maximum_soc"
        :isLoading="isSummaryLoading"
        size="sm"
        class="w-[20%] flex-1"
      />
    </div>

    <TrendChart
      class="max-h-full flex-grow overflow-hidden"
      v-if="view === 'trend'"
      :data="trends"
      :metrics="['temp', 'soc', 'duration', 'discharge']"
      :is-loading="isTrendsLoading"
    />

    <FullDataTable :data="list || []" :headers="headers" itemKey="systemid" v-else>
      <template #system_name="{ rowData }">
        <MainCell :label="rowData.system_name" :id="rowData.systemid" />
      </template>
      <template #totalEnergy="{ rowData }">
        <GlobalEnergyCell :data="rowData as unknown as GlobalEnergyCellData" />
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
      <template #avg_duration="{ rowData }">
        <AverageDurationCell :value="rowData.avg_duration" />
      </template>
      <template #avg_soc="{ rowData }">
        <SocCell :value="rowData.avg_soc" />
      </template>
    </FullDataTable>
  </FlexLayout>
</template>
