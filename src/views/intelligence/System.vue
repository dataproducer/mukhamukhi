<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'

import GenericCard from '@/features/cards/GenericCard.vue'
import DateInterval from '@/features/date-interval/DateInterval.vue'
import VerticalBarChart from '@/components/charts/VerticalBarChart/VerticalBarChart.vue'
import { FullDataTable } from '@/features/full-data-table'
import { DataTable, type Header } from '@/components/DataTable'
import { formatValue } from '@/utils/number'
import { useSystemCycleList } from '@/api/system/useSystemCycleList'
import { useSystemCycleSummary } from '@/api/system/useSystemCycleSummary'
import dayjs from '@/lib/dayjs'
import MainCell from '@/features/full-data-table/MainCell.vue'

const route = useRoute()
const systemId = computed(() => {
  const id = Number(route.params.systemId)
  return Number.isFinite(id) ? id : undefined
})

const { data: cycles, isLoading: isCyclesLoading } = useSystemCycleList(systemId)
const { data: summary, isLoading: isSummaryLoading } = useSystemCycleSummary(systemId)

const systemTableHeaders: Header[] = [
  { key: 'cycle_id', label: 'Cycle ID', sortByKey: 'cycle_id' },
  { key: 'start_time', label: 'Start Time', sortByKey: 'start_time' },
  { key: 'discharged_energy', label: 'Discharge Energy (kWh)', sortByKey: 'discharged_energy' },
  { key: 'zero_hundred', label: '0-100-0 RTE (%)', sortByKey: 'efficiency' },
  { key: 'twenty_eighty', label: '20-80-20 RTE (%)', sortByKey: 'efficiency_208020' },
]

const cycleCategories = computed(() => cycles.value?.map((row) => row.cycle_id.toString()) ?? [])
const systemEnergySeries = computed(() => [
  {
    name: '20-80-20 RTE (%)',
    data:
      cycles.value?.map((row) =>
        row.efficiency_208020 ? row.efficiency_208020 * 100 : row.efficiency,
      ) ?? [],
  },
])

const formatCycleDate = (value: string) => dayjs(value).format('MMM DD, YYYY HH:mm')
</script>
<template>
  <NavBar>
    <DateInterval />
  </NavBar>

  <FlexLayout class="contained grow gap-9 pt-8">
    <div class="w-full flex justify-between gap-4">
      <GenericCard
        title="Total Cycles"
        :value="summary?.cycle_count ?? '-'"
        :isLoading="isSummaryLoading"
        class="w-full max-w-[250px]"
      />
      <GenericCard
        title="Discharge Energy"
        :value="summary?.total_discharged_energy ?? '-'"
        unit="kWh"
        :isLoading="isSummaryLoading"
        class="w-full max-w-[250px]"
      />
      <GenericCard
        title="0-100-0 RTE"
        :value="summary?.avg_cycle_efficiency ?? '-'"
        unit="%"
        :isLoading="isSummaryLoading"
        class="w-full max-w-[250px]"
      />
      <GenericCard
        title="20-80-20 RTE"
        :value="summary?.avg_cycle_efficiency_208020 ?? '-'"
        unit="%"
        :isLoading="isSummaryLoading"
        class="w-full max-w-[250px]"
      />
    </div>
    <div class="w-full flex flex-col overflow-auto grow">
      <div class="w-full flex flex-col border border-gray-300 px-6 py-4">
        <div class="grow">
          <VerticalBarChart :series="systemEnergySeries" :categories="cycleCategories" />
        </div>
      </div>

      <div class="w-full flex grow mt-10">
        <DataTable
          :data="cycles || []"
          :headers="systemTableHeaders"
          item-key="cycle_id"
          :loading="isCyclesLoading"
          class="h-auto overflow-visible"
        >
          <template #filter><span></span></template>
          <template #cycle_id="{ rowData }">
            <MainCell
              :label="rowData.cycle_id"
              :id="rowData.cycle_id"
              :url="`/intelligence/detail/${systemId}/${rowData.cycle_id}`"
            />
          </template>

          <template #start_time="{ rowData }">
            {{ formatCycleDate(String(rowData.start_time)) }}
          </template>

          <template #discharged_energy="{ rowData }">
            <div>{{ formatValue(Number(rowData.discharged_energy), 2) }} kWh</div>
            <div>{{ formatValue(Number(rowData.discharged_energy_per_pbu), 2) }} / PBU</div>
          </template>

          <template #zero_hundred="{ rowData }"> {{ rowData.efficiency ?? '-' }}% </template>

          <template #twenty_eighty="{ rowData }">
            {{ rowData.efficiency_208020 ?? '-' }}%
          </template>
        </DataTable>
      </div>
    </div>
  </FlexLayout>
</template>
