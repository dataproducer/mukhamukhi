<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useSwitchView } from '@/features/switch-view'

import { useBlockSummary, useCubeList, useBlockTrends } from '@/api'

import { FullDataTable, MainTableCell } from '@/features/full-data-table/'

import { TempCard, PowerCard, GlobalEnergyCard, SocCard, EventsCard } from '@/features/cards'

const route = useRoute()
const blockId = computed(() => Number(route.params.blockId))

const { view } = useSwitchView('trend')

const { data: summary, isLoading: isSummaryLoading } = useBlockSummary(blockId)
const { data: cubeList, isLoading: isListLoading } = useCubeList(blockId)

const headers = [
  { key: 'cube_name', label: 'Cube Name', sortByKey: 'cube_name', colgroup: 'w-[15%]' },
  { key: 'temperature', label: 'Temperature', sortByKey: 'temperature', colgroup: 'w-[15%]' },
  { key: 'voltage', label: 'Voltage', sortByKey: 'voltage', colgroup: 'w-[15%]' },
  { key: 'soc', label: 'SoC', sortByKey: 'soc', colgroup: 'w-[15%]' },
]

const { trends, isLoading: isTrendsLoading } = useBlockTrends(blockId)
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
        :power="summary?.block_power"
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
      :data="cubeList || []"
      :headers="headers"
      itemKey="systemNasme"
      v-else-if="view === 'table' && !isListLoading"
    >
      <template #cube_name="{ rowData }">
        <MainTableCell :label="rowData.cube_name" :id="rowData.cubeid" />
      </template>
      <template #soc="{ rowData }">
        <td>
          <span class="font-bold">{{ rowData.soc }}</span>
        </td>
      </template>
    </FullDataTable>
  </FlexLayout>
</template>
