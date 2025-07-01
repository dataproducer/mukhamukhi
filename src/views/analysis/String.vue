<script setup lang="ts">
import { computed } from 'vue'
import { useBreadcrumbsStore } from '@/stores/useBreadcrumbsStore'
import { useSwitchView } from '@/features/switch-view'
import { FullDataTable } from '@/features/full-data-table'

import { useStringSummary, usePbuList } from '@/api'

import { MainCell, SocCell, TempCell, VoltageCell } from '@/features/full-data-table/'

import { TempCard, PowerCard, GlobalEnergyCard, SocCard, EventsCard } from '@/features/cards'

import { StringPlot } from '@/features/plots'
import { useStringTrends } from '@/api'

const store = useBreadcrumbsStore()
const stringId = computed(() => store.levelIds.string)

const { view } = useSwitchView()

const { data: summary, isLoading: isSummaryLoading } = useStringSummary(stringId)
const { data: pbuList } = usePbuList(stringId)

const headers = [
  { key: 'pbu_name', label: 'PBU Name', sortByKey: 'pbu_name', colgroup: 'w-[15%]' },
  { key: 'avg_temp', label: 'Temperature', sortByKey: 'avg_temp', colgroup: 'w-[15%]' },
  { key: 'sum_voltage', label: 'Voltage', sortByKey: 'sum_voltage', colgroup: 'w-[15%]' },
  { key: 'avg_soc', label: 'SoC', sortByKey: 'avg_soc', colgroup: 'w-[15%]' },
]
// const { trends, isLoading: isTrendsLoading } = useStringDetailedTrends(stringId)

const { trends, isLoading: isTrendsLoading } = useStringTrends(stringId)
</script>
<template>
  <FlexLayout class="flex-grow gap-4">
    <!-- <transition name="fade" mode="out-in"> -->
    <div class="min-h-[169px] w-full flex gap-4 overflow-hidden" v-if="view !== 'plot'">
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
    <!-- </transition> -->

    <div class="w-full flex flex-grow flex-col overflow-hidden">
      <!-- <div class="h-10 flex flex-none items-center justify-between" v-if="view !== 'plot'">
        <slot name="filter" :setFilter="setFilter" :resetFilter="resetFilter">
          <transition name="fade" mode="out-in">
            <div v-if="view === 'table'">
              <DataTableFilter @filter="setFilter" @reset="resetFilter" v-if="view === 'table'" />
            </div>
            <div v-else-if="view === 'trend'">
              <GroupsAndMetrics />
            </div>
          </transition>
        </slot>
      </div> -->

      <FullDataTable
        v-if="view === 'table' && pbuList !== undefined"
        :data="pbuList"
        :headers="headers"
        item-key="pbu_pos"
        class="border-[.5px] border-border"
      >
        <template #pbu_name="{ rowData }">
          <MainCell
            :label="rowData.pbu_name"
            :id="rowData.pbu_pos"
            :url="`/analysis/pbu/${stringId}/${rowData.pbu_pos}`"
          />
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
      </FullDataTable>

      <!-- string trend-->

      <TrendChart
        v-if="view === 'trend'"
        class="max-h-full flex-grow overflow-hidden"
        :data="trends"
        :is-loading="isTrendsLoading"
        :measurements="['temp', 'soc', 'voltage', 'power']"
        :measurement-labels="{ power: 'Power(W)' }"
        :metric-labels="{
          temp: { min: 'Temperature' },
          soc: { min: 'SoC (%)' },
          voltage: { min: 'Voltage (V)' },
          current: { min: 'Temperature (°C)' },
          power: { min: 'Power (W)' },
        }"
      />

      <!-- string plot-->
      <StringPlot v-if="view === 'plot'" />
    </div>
  </FlexLayout>
</template>
