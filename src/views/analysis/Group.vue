<script setup lang="ts">
import { computed } from 'vue'
import { FullTableTrend } from '@/features/full-table-trend'
import { useBreadcrumbsStore } from '@/views/analysis/features/breadcrumbs/useBreadcrumbsStore'
import { useSwitchView } from '@/features/switch-view'

import { useGroupSummary, useGroupTrend, useStringList } from '@/api'
import { TempCard, PowerCard, GlobalEnergyCard, SocCard } from '@/features/cards'

import { MainCell, SocCell, TempCell, VoltageCell } from '@/features/full-data-table/'

import { useDateInterval } from '@/features/date-interval/useDateInterval'

import { GroupPlot } from '@/features/plots'
import { redirectToAllowedView } from '@/utils/view'
import { type TrendTypes } from '@/api/types'

redirectToAllowedView(['table', 'trend'])

const store = useBreadcrumbsStore()
const systemId = computed(() => store.levelIds.system)
const groupId = computed(() => store.levelIds.group)

const { view } = useSwitchView()

const { data: summary, isLoading: isSummaryLoading } = useGroupSummary(groupId)

const { trends, isLoading: isTrendsLoading } = useGroupTrend(systemId, groupId)

const { data: list } = useStringList(groupId)

const dateInterval = useDateInterval()

const headers = [
  { key: 'string_name', label: 'String', sortByKey: 'string_name', colgroup: 'w-[15%]' },
  { key: 'avg_temp', label: 'Temperature', sortByKey: 'avg_temp', colgroup: 'w-[15%]' },
  { key: 'sum_voltage', label: 'Voltage', sortByKey: 'sum_voltage', colgroup: 'w-[15%]' },
  { key: 'avg_soc', label: 'SoC', sortByKey: 'avg_soc', colgroup: 'w-[15%]' },
]
</script>
<template>
  <FlexLayout class="grow gap-9">
    <div class="min-h-[169px] w-full flex gap-4 overflow-hidden" v-if="view !== 'plot'">
      <!-- <GroupCard
        child_group_name="Strings"
        :child_count="summary?.count_child"
        :isLoading="isSummaryLoading"
        class="w-[20%] flex-1"
      /> -->
      <GlobalEnergyCard
        :charging="summary?.avg_charge_energy"
        :discharging="summary?.avg_discharge_energy"
        :isLoading="isSummaryLoading"
        class="w-[20%] flex-1"
      />
      <PowerCard
        :power="summary?.sum_power"
        :charging="summary?.charge_power"
        :discharging="summary?.discharge_power"
        :resting="summary?.rest_power"
        :isLoading="isSummaryLoading"
        class="w-[20%] flex-1"
      />

      <TempCard
        :temp="summary?.avg_temp"
        :min="summary?.min_temp"
        :max="summary?.max_temp"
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

      <!-- <SocCard
        :title="`SoH`"
        :average="summary?.avg_soh"
        :min="summary?.min_soh"
        :max="summary?.max_soh"
        :isLoading="isSummaryLoading"
        class="w-[20%] flex-1"
      /> -->
    </div>

    <div class="w-full flex grow flex-col overflow-hidden">
      <FullTableTrend
        v-if="view === 'table'"
        :data="list || []"
        :headers="headers"
        itemKey="customer_name"
      >
        <template #string_name="{ rowData }">
          <MainCell
            :label="rowData.string_name"
            :id="rowData.string_id"
            :url="`/analysis/string/${rowData.string_id}`"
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

        <template #trend>
          <TrendChart
            class="h-full"
            :data="trends"
            :measurements="
              dateInterval.bucket.value !== 'minute'
                ? ['temp', 'soc', 'energy_discharged']
                : ['temp', 'soc']
            "
            :is-loading="isTrendsLoading"
          />
        </template>
      </FullTableTrend>

      <TrendChart
        v-if="view === 'trend'"
        class="max-h-full grow overflow-hidden"
        :data="trends"
        :is-loading="isTrendsLoading"
        :measurements="
          [
            'temp',
            'soc',
            dateInterval.bucket.value === 'daily' && 'energy_discharged',
            'power',
            'voltage',
            'current',
          ].filter(Boolean) as TrendTypes[]
        "
      />

      <!-- group plot-->
      <GroupPlot v-if="view === 'plot'" />
    </div>
  </FlexLayout>
</template>
