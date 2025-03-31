<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useSwitchView, SwitchView } from '@/features/switch-view'

import { useStringSummary, usePbuList } from '@/api'

import { MainCell, SocCell, TempCell, VoltageCell } from '@/features/full-data-table/'

import { useDataTable } from '@/components/DataTable'
import { TempCard, PowerCard, GlobalEnergyCard, SocCard, EventsCard } from '@/features/cards'

import { StringTrend, GroupsAndMetrics } from '@/features/trends'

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
const { setFilter, filteredRecords, resetFilter } = useDataTable(
  computed(() => pbuList.value || []),
)

// const { trends, isLoading: isTrendsLoading } = useStringTrends(stringId)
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

    <div class="w-full flex flex-grow flex-col overflow-hidden">
      <div class="h-10 flex flex-none items-center justify-between">
        <slot name="filter" :setFilter="setFilter" :resetFilter="resetFilter">
          <transition name="fade" mode="out-in">
            <div v-if="view === 'table'">
              <DataTableFilter @filter="setFilter" @reset="resetFilter" v-if="view === 'table'" />
            </div>
            <div v-else>
              <GroupsAndMetrics />
            </div>
          </transition>

          <SwitchView
            :views="{ 'table-view': 'table', 'trend-view': 'trend', 'plot-view': 'multi-trend' }"
          />
        </slot>
      </div>

      <!-- <transition name="fade" mode="out-in"> -->
      <div v-if="view === 'table'" class="mt-6 flex-grow overflow-hidden">
        <div class="h-full overflow-auto">
          <DataTable
            :data="filteredRecords"
            :headers="headers"
            item-key="customer_name"
            class="border-[.5px] border-border"
          >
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
          </DataTable>
        </div>
      </div>
      <StringTrend v-else />
      <!-- </transition> -->
      <!-- <div class="mt-6 text-right" v-if="total > 10">
        <slot name="pagination">
          <DataTablePagination :page="1" :total="120" :per-page="10" />
        </slot>
      </div> -->
    </div>

    <!-- <FullTableTrend :data="pbuList || []" :headers="headers" itemKey="customer_name">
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
          :metrics="['soc', 'temp', 'power', 'duration', 'discharge']"
          :is-loading="isTrendsLoading"
        />
      </template>
    </FullTableTrend> -->
  </FlexLayout>
</template>
