<script setup lang="ts">
import { computed } from 'vue'
import { FullTableTrend } from '@/features/full-table-trend'
import { formatValue } from '@/utils/number'

import { useRoute } from 'vue-router'

import { useGroupSummary, useGroupTrend, useStringList } from '@/api'
import { GroupCard, TempCard, PowerCard, GlobalEnergyCard, SocCard } from '@/features/cards'

import { MainCell, SocCell, TempCell } from '@/features/full-data-table/'

const route = useRoute()

const systemId = computed(() => Number(route.params.systemId))
const leafId = computed(() => Number(route.params.leafId))

const { data: summary, isLoading: isSummaryLoading } = useGroupSummary(leafId)

const { trends, isLoading: isTrendsLoading } = useGroupTrend(systemId, leafId)

const { data: list } = useStringList(leafId)

const headers = [
  { key: 'string_name', label: 'String', sortByKey: 'string_name', colgroup: 'w-[15%]' },
  { key: 'avg_temp', label: 'Temperature', sortByKey: 'avg_temp', colgroup: 'w-[15%]' },
  { key: 'sum_voltage', label: 'Voltage', sortByKey: 'sum_voltage', colgroup: 'w-[15%]' },
  { key: 'avg_soc', label: 'SoC', sortByKey: 'avg_soc', colgroup: 'w-[15%]' },
]
</script>
<template>
  <FlexLayout class="flex-grow gap-9">
    <div class="w-full flex gap-4 overflow-hidden">
      <GroupCard
        child_group_name="Strings"
        :child_count="summary?.count_child"
        :isLoading="isSummaryLoading"
        class="w-[20%] flex-1"
      />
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

      <SocCard
        :title="`SoH`"
        :average="summary?.avg_soh"
        :min="summary?.min_soh"
        :max="summary?.max_soh"
        :isLoading="isSummaryLoading"
        class="w-[20%] flex-1"
      />
    </div>

    <FullTableTrend :data="list || []" :headers="headers" itemKey="customer_name">
      <template #string_name="{ rowData }">
        <MainCell :label="rowData.string_name" :id="`string/${rowData.string_id}`" />
      </template>

      <template #sum_voltage="{ rowData }">
        <span class="text-sm text-gray-900">{{ formatValue(Number(rowData.sum_voltage)) }}</span>
      </template>

      <template #avg_soc="{ rowData }">
        <SocCell :value="rowData.avg_soc" />
      </template>

      <template #avg_temp="{ rowData }">
        <TempCell :value="rowData.avg_temp" />
      </template>

      <template #trend>
        <TrendChart
          class="h-full"
          :data="trends"
          :metrics="['temp', 'soc', 'discharge_duration', 'energy_discharged']"
          :is-loading="isTrendsLoading"
        />
      </template>
    </FullTableTrend>
  </FlexLayout>
</template>
