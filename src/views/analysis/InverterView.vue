<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import DateRange from '@/features/date-range/DateRange.vue'
import { SwitchView, useSwitchView } from '@/features/switch-view'

import { useInverterSummary, useBlockList, useInverterTrends } from '@/api'

import {
  FullDataTable,
  MainCell,
  GlobalEnergyCell,
  type GlobalEnergyCellData,
  SocCell,
  AverageDurationCell,
} from '@/features/full-data-table/'

import {
  BlocksCard,
  TempCard,
  PowerCard,
  GlobalEnergyCard,
  SocCard,
  EventsCard,
} from '@/features/cards'

const route = useRoute()
const inverterId = computed(() => Number(route.params.inverterId))

const { view } = useSwitchView()

const { data: summary, isLoading: isSummaryLoading } = useInverterSummary(inverterId)
const { data: list } = useBlockList(inverterId)

const headers = [
  { key: 'blocks', label: 'Inverters', sortByKey: 'blocks', colgroup: 'w-[15%]' },
  { key: 'no_of_strings', label: 'Strings', sortByKey: 'no_of_strings', colgroup: 'w-[15%]' },
  { key: 'totalEnergy', label: 'Total Energy', sortByKey: 'status', colgroup: 'w-[15%]' },
  {
    key: 'avg_duration',
    label: 'Average Duration',
    sortByKey: 'avg_duration',
    colgroup: 'w-[15%]',
  },
  { key: 'avg_soc', label: 'SoC', sortByKey: 'avg_soc', colgroup: 'w-[15%]' },
  { key: 'status', label: 'Status', sortByKey: 'status', colgroup: 'w-[15%]' },
]

const { trends, isLoading: isTrendsLoading } = useInverterTrends(inverterId)
</script>
<template>
  <NavBar>
    <DateRange />
    <SwitchView :views="{ 'table-view': 'table', 'trend-view': 'trend' }" />
  </NavBar>
  <FlexLayout class="contained flex-grow gap-9 pt-8">
    <div class="w-full flex gap-4 overflow-hidden">
      <BlocksCard
        :blocks="summary?.block_count"
        :charge="summary?.block_charging_count"
        :discharge="summary?.block_discharging_count"
        :isLoading="isSummaryLoading"
        size="sm"
        class="flex-1"
      />
      <TempCard
        :temp="summary?.temp_avg"
        :min="summary?.temp_min"
        :max="summary?.temp_max"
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
      <PowerCard
        :power="summary?.inverter_power"
        :active="summary?.string_active_count"
        :inactive="summary?.string_inactive_count"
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
      <EventsCard
        :events="summary?.event_count"
        :faults="summary?.fault_event_count"
        :warnings="summary?.warning_event_count"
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

    <FullDataTable :data="list || []" :headers="headers" itemKey="blockid" v-else>
      <template #blocks="{ rowData }">
        <MainCell :label="rowData.blocks" :id="rowData.blockid" />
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
        <td>
          <SocCell :value="rowData.avg_soc" />
        </td>
      </template>
    </FullDataTable>
  </FlexLayout>
</template>
