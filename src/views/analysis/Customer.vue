<script setup lang="ts">
import { computed } from 'vue'

import { formatValue } from '@/utils/number'

import { useDateRange } from '@/features/date-range'
import DateRange from '@/features/date-range/DateRange.vue'
import { SwitchView } from '@/features/switch-view'

import { useCustomerSummary, useSystemsList, useCustomerTrends } from '@/api'

import { FullTableTrend } from '@/features/full-table-trend'

import { useBreadcrumbsStore } from '@/stores/useBreadcrumbsStore'

import {
  MainCell,
  GlobalEnergyCell,
  type GlobalEnergyCellData,
  SocCell,
  AverageDurationCell,
  type StatusCellStatus,
  StatusCell,
} from '@/features/full-data-table/'

import {
  SystemsCard,
  GlobalEnergyCard,
  AverageDurationCard,
  SocCard,
  NameplateEnergyCard,
} from '@/features/cards'

// const route = useRoute()
const store = useBreadcrumbsStore()
const customerId = computed(() => store.levelIds.customer)

// const customerId = computed(() => Number(route.params.customerId))

const { data: summary, isLoading: isSummaryLoading } = useCustomerSummary(customerId)
const { data: list } = useSystemsList(customerId)

const dateRange = useDateRange()

const headers = [
  { key: 'system_name', label: 'System Name', sortByKey: 'system_name', colgroup: 'w-[15%]' },
  { key: 'count_string', label: 'Strings', sortByKey: 'count_string', colgroup: 'w-[15%]' },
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
  <NavBar>
    <DateRange />
    <SwitchView :views="{ 'table-view': 'table', 'trend-view': 'trend' }" />
  </NavBar>
  <FlexLayout class="contained flex-grow gap-9 pt-8">
    <div class="w-full flex gap-4 overflow-hidden">
      <SystemsCard
        :systems="summary?.count_system"
        :isLoading="isSummaryLoading"
        class="w-[20%] flex-1"
      />
      <!-- <StringsCard
        :strings="summary?.count_string"
        :active="summary?.count_string_active"
        :inactive="summary?.count_string_inactive"
        :isLoading="isSummaryLoading"
        class="w-[20%] flex-1"
      /> -->

      <GlobalEnergyCard
        :charging="summary?.global_charge_energy"
        :discharging="summary?.global_discharge_energy"
        :globalRuntime="summary?.global_run_time_hours"
        :isLoading="isSummaryLoading"
        class="w-[20%] flex-1"
      />

      <NameplateEnergyCard
        :sum="summary?.sum_nameplate"
        :total="summary?.total_stored_energy"
        :isLoading="isSummaryLoading"
        class="flex-1"
      />

      <AverageDurationCard
        :averageDuration="summary?.average_discharge_duration"
        :lessThan4="summary?.discharge_percentage_less_4"
        :between4And6="summary?.discharge_percentage_between_4_6"
        :between6And10="summary?.discharge_percentage_between_6_10"
        :greaterThan10="summary?.discharge_percentage_greater_10"
        :isLoading="isSummaryLoading"
        class="w-[20%] flex-1"
      />

      <SocCard
        :average="summary?.avg_soc"
        :min="summary?.min_soc"
        :max="summary?.max_soc"
        :isLoading="isSummaryLoading"
        class="w-[20%] flex-1"
      />
    </div>

    <FullTableTrend :data="list || []" :headers="headers" itemKey="customer_name">
      <template #system_name="{ rowData }">
        <MainCell
          :label="rowData.system_name"
          :id="rowData.system_id"
          :url="`/analysis/system/${rowData.system_id}`"
        />
      </template>
      <template #totalEnergy="{ rowData }">
        <GlobalEnergyCell :data="rowData as unknown as GlobalEnergyCellData" />
      </template>
      <template #status="{ rowData }">
        <StatusCell :status="rowData.status as unknown as StatusCellStatus" />
      </template>
      <template #avg_duration="{ rowData }">
        <AverageDurationCell
          :value="rowData.avg_duration ? formatValue(Number(rowData.avg_duration)) : null"
        />
      </template>
      <template #avg_soc="{ rowData }">
        <SocCell :value="rowData.avg_soc" />
      </template>

      <template #trend>
        <TrendChart
          class="h-full"
          :data="trends"
          :metrics="
            dateRange.intervalValue.value !== 6
              ? ['temp', 'soc', 'discharge_duration', 'energy_discharged']
              : ['temp', 'soc']
          "
          :is-loading="isTrendsLoading"
        />
      </template>
    </FullTableTrend>
  </FlexLayout>
</template>
