<script setup lang="ts">
import DateRange from '@/features/date-range/DateRange.vue'
import { SwitchView, useSwitchView } from '@/features/switch-view'

import { useFleetSummary, useFleetList, useFleetTrends } from '@/api'

import {
  FullDataTable,
  MainCell,
  GlobalEnergyCell,
  type GlobalEnergyCellData,
  StatusCell,
  type StatusCellStatus,
  SocCell,
  AverageDurationCell,
} from '@/features/full-data-table/'

import {
  SystemsCard,
  BlocksCard,
  GlobalEnergyCard,
  AverageDurationCard,
  SocCard,
} from '@/features/cards'

import { useRoute } from 'vue-router'
const route = useRoute()

const { data: summary, isLoading: isSummaryLoading } = useFleetSummary()
const { data: list } = useFleetList()

const { view } = useSwitchView()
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

const { trends, isLoading: isTrendsLoading } = useFleetTrends()
</script>
<template>
  <NavBar
    ><DateRange /> <SwitchView :views="{ 'table-view': 'table', 'trend-view': 'trend' }"
  /></NavBar>
  <FlexLayout class="contained flex-grow gap-9 pt-8">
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
    </div>

    <TrendChart
      class="max-h-full flex-grow overflow-hidden"
      v-if="view === 'trend'"
      :data="trends"
      :metrics="['temp', 'soc', 'duration', 'discharge']"
      :is-loading="isTrendsLoading"
    />

    <FullDataTable :data="list || []" :headers="headers" itemKey="customer_name" v-else>
      <template #customer_name="{ rowData }">
        <MainCell :label="rowData.customer_name" :id="rowData.customer_id" />
      </template>
      <template #system_name="{ rowData }">
        <MainCell
          :label="rowData.system_name"
          :id="rowData.systemid"
          :url="`${route.path}/${rowData.customer_id}/${rowData.systemid}`"
        />
      </template>
      <template #totalEnergy="{ rowData }">
        <GlobalEnergyCell :data="rowData as unknown as GlobalEnergyCellData" />
      </template>
      <template #status="{ rowData }">
        <StatusCell :status="rowData.status as unknown as StatusCellStatus" />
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
