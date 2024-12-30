<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useSwitchView } from '@/features/switch-view'

import { useStringSummary, usePbuList, useStringTrends } from '@/api'

import { FullDataTable, MainTableCell } from '@/features/full-data-table/'

import { TempCard, PowerCard, GlobalEnergyCard, SocCard, EventsCard } from '@/features/cards'

const route = useRoute()
const stringId = computed(() => Number(route.params.stringId))

const { view } = useSwitchView()

const { data: summary, isLoading: isSummaryLoading } = useStringSummary(stringId)
const { data: pbuList, isLoading: isListLoading } = usePbuList(stringId)

const headers = [
  { key: 'pbuname', label: 'PBU Name', sortByKey: 'pbuname', colgroup: 'w-[15%]' },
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
        :power="summary?.string_power"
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
      :is-loading="isTrendsLoading"
    />
    <FullDataTable
      :data="pbuList || []"
      :headers="headers"
      itemKey="pbuid"
      v-else-if="view === 'table' && !isListLoading"
    >
      <template #pbuname="{ rowData }">
        <MainTableCell
          :label="rowData.pbuname"
          :id="rowData.pbu_pos"
          :url="`${route.path}/${rowData.pbu_pos}`"
        />
      </template>

      <template #avg_soc="{ rowData }">
        <td>
          <span class="font-bold">{{ rowData.avg_soc }}</span>
        </td>
      </template>
    </FullDataTable>
  </FlexLayout>
</template>
