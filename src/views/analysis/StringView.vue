<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useGetView } from '@/features/switch-view'

import { useStringSummary, useCubeList } from '@/api'

import { FullDataTable, MainTableCell } from '@/features/full-data-table/'

import { TempCard, PowerCard, GlobalEnergyCard, SocCard, EventsCard } from '@/features/cards'

const route = useRoute()
const stringId = computed(() => Number(route.params.stringId))

const { view } = useGetView('table')

const { data: summary, isLoading: isSummaryLoading } = useStringSummary(stringId)
const { data: pbuList } = useCubeList(stringId)

const headers = [
  { key: 'pbu_name', label: 'PBU Name', sortByKey: 'pbu_name', colgroup: 'w-[15%]' },
  { key: 'temperature', label: 'Temperature', sortByKey: 'temperature', colgroup: 'w-[15%]' },
  { key: 'voltage', label: 'Voltage', sortByKey: 'voltage', colgroup: 'w-[15%]' },
  { key: 'soc', label: 'SoC', sortByKey: 'soc', colgroup: 'w-[15%]' },
]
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

    <Transition name="fade">
      <LineChart class="mt-4 h-full" v-if="view === 'trend'" />
      <FullDataTable :data="pbuList || []" :headers="headers" itemKey="systemNasme" v-else>
        <template #cube_name="{ rowData }">
          <MainTableCell :label="rowData.cube_name" :id="rowData.cubeid" />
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
      </FullDataTable>
    </Transition>
  </FlexLayout>
</template>
