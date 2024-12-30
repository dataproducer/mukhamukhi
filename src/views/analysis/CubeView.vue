<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useSwitchView } from '@/features/switch-view'

import { useCubeSummary, useStringList, useCubeTrends } from '@/api'

import { FullDataTable, MainTableCell } from '@/features/full-data-table/'
import { formatValue } from '@/utils/number'

import { TempCard, PowerCard, GlobalEnergyCard, SocCard, EventsCard } from '@/features/cards'

const route = useRoute()
const cubeId = computed(() => Number(route.params.cubeId))

const { view } = useSwitchView()

const { data: summary, isLoading: isSummaryLoading } = useCubeSummary(cubeId)
const { data: stringList, isLoading: isListLoading } = useStringList(cubeId)

const headers = [
  { key: 'strings', label: 'String Name', sortByKey: 'strings', colgroup: 'w-[15%]' },
  { key: 'avg_temp', label: 'Temperature', sortByKey: 'avg_temp', colgroup: 'w-[15%]' },
  { key: 'voltage_sum', label: 'Voltage', sortByKey: 'voltage_sum', colgroup: 'w-[15%]' },
  { key: 'avg_soc', label: 'SoC', sortByKey: 'avg_soc', colgroup: 'w-[15%]' },
]

const { trends, isLoading: isTrendsLoading } = useCubeTrends(cubeId)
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
      :metrics="['temp', 'soc']"
      :is-loading="isTrendsLoading"
    />
    <FullDataTable
      :data="stringList || []"
      :headers="headers"
      itemKey="stringid"
      v-else-if="view === 'table' && !isListLoading"
    >
      <template #strings="{ rowData }">
        <MainTableCell :label="rowData.strings" :id="rowData.stringid" />
      </template>
      <template #avg_soc="{ rowData }">
        <td>
          <span class="font-bold">{{ formatValue(rowData.avg_soc || 0, 2) }}</span>
        </td>
      </template>
    </FullDataTable>
  </FlexLayout>
</template>
