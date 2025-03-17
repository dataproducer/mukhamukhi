<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useSwitchView } from '@/features/switch-view'

import { useStringSummary, usePbuList, useStringTrends } from '@/api'

import { FullTableTrend } from '@/features/full-table-trend'
import { MainCell, SocCell, TempCell, VoltageCell } from '@/features/full-data-table/'

import {
  TempCard,
  PowerCard,
  GlobalEnergyCard,
  SocCard,
  EventsCard,
  VoltageCell,
} from '@/features/cards'

const route = useRoute()
const stringId = computed(() => Number(route.params.stringId))

const { view } = useSwitchView()

const { data: summary, isLoading: isSummaryLoading } = useStringSummary(stringId)
const { data: pbuList } = usePbuList(stringId)

const headers = [
  { key: 'pbu_name', label: 'PBU Name', sortByKey: 'pbu_name', colgroup: 'w-[15%]' },
  { key: 'avg_temp', label: 'Temperature', sortByKey: 'avg_temp', colgroup: 'w-[15%]' },
  { key: 'sum_voltage', label: 'Voltage', sortByKey: 'sum_voltage', colgroup: 'w-[15%]' },
  { key: 'avg_soc', label: 'SoC', sortByKey: 'avg_soc', colgroup: 'w-[15%]' },
]

const { trends, isLoading: isTrendsLoading } = useStringTrends(stringId)
</script>
<template>
  <FlexLayout class="flex-grow gap-4">
    <div class="min-h-[169px] w-full flex gap-4 overflow-hidden">
      <TempCard
        :temp="summary?.avg_temp"
        :min="summary?.min_temp"
        :max="summary?.max_temp"
        :isLoading="isSummaryLoading"
        class="w-[20%] flex-1"
      />
      <GlobalEnergyCard
        :charging="summary?.avg_charge_energy"
        :discharging="summary?.avg_discharge_energy"
        :globalRuntime="summary?.avg_run_time_hours"
        :isLoading="isSummaryLoading"
        class="w-[20%] flex-1"
      />
      <PowerCard
        :power="summary?.string_power"
        :active="summary?.count_active_string"
        :inactive="summary?.count_inactive_string"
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
      <EventsCard
        :events="summary?.count_event"
        :faults="summary?.count_fault_event"
        :warnings="summary?.count_warning_event"
        :isLoading="isSummaryLoading"
        class="w-[20%] flex-1"
      />
    </div>

    <FullTableTrend :data="pbuList || []" :headers="headers" itemKey="customer_name">
      <template #pbu_name="{ rowData }">
        <MainCell :label="rowData.pbu_name" :id="`pbu/${rowData.pbu_pos}`" />
      </template>

      <template #avg_soc="{ rowData }">
        <SocCell :value="rowData.avg_soc" />
      </template>

      <template #avg_temp="{ rowData }">
        <TempCell :value="rowData.avg_temp" />
      </template>

      <template #sum_voltage="{ rowData }">
        <VoltageCell :value="rowData.sum_voltage" />
      </template>

      <template #trend>
        <TrendChart
          class="max-h-full flex-grow overflow-hidden"
          v-if="view === 'trend'"
          :data="trends"
          :is-loading="isTrendsLoading"
        />
      </template>
    </FullTableTrend>
  </FlexLayout>
</template>
