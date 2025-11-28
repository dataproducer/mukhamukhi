<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'

import GenericCard, { type GenericCardIcon } from '@/features/cards/GenericCard.vue'
import DateInterval from '@/features/date-interval/DateInterval.vue'
import VerticalBarChart from '@/components/charts/VerticalBarChart/VerticalBarChart.vue'

import { useSystemCycleList } from '@/api/system/useSystemCycleList'
import { useSystemCycleSummary } from '@/api/system/useSystemCycleSummary'
import SystemCyclesTable from './components/SystemTable.vue'

const route = useRoute()
const systemId = computed(() => {
  const id = Number(route.params.systemId)
  return Number.isFinite(id) ? id : undefined
})

const { data: cycles, isLoading: isCyclesLoading } = useSystemCycleList(systemId)
const { data: summary, isLoading: isSummaryLoading } = useSystemCycleSummary(systemId)

type SummaryCard = { title: string; value: number | string; unit?: string; icon?: GenericCardIcon }

const summaryCards = computed<SummaryCard[]>(() => [
  {
    title: 'Total Cycles',
    value: summary.value?.cycle_count ?? '-',
    icon: 'cycle',
  },
  {
    title: 'Total Discharge Energy',
    value: summary.value?.total_discharged_energy ?? '-',
    unit: 'kWh',
    icon: 'discharge',
  },
  {
    title: 'Average Discharge Energy',
    value: summary.value?.avg_cycle_discharged_energy ?? '-',
    unit: 'kWh',
    icon: 'discharge',
  },
  {
    title: '0-100-0 RTE',
    value: summary.value?.avg_cycle_efficiency ?? '-',
    unit: '%',
    icon: 'power',
  },
  {
    title: '20-80-20 RTE',
    value: summary.value?.avg_cycle_efficiency_208020 ?? '-',
    unit: '%',
    icon: 'power',
  },
])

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
</script>
<template>
  <NavBar>
    <DateInterval />
  </NavBar>

  <FlexLayout class="contained grow gap-9 pt-8">
    <div class="min-h-[90px] w-full flex gap-4 overflow-hidden">
      <GenericCard
        v-for="card in summaryCards"
        :key="card.title"
        :title="card.title"
        :value="card.value"
        :unit="card.unit"
        :icon="card.icon"
        :isLoading="isSummaryLoading"
        class="basis-1/5"
      />
    </div>
    <div class="w-full flex flex-col overflow-auto grow">
      <div class="w-full flex flex-col border border-gray-300 px-6 py-4">
        <div class="grow">
          <VerticalBarChart :series="systemEnergySeries" :categories="cycleCategories" />
        </div>
      </div>

    <div class="w-full flex grow flex-col overflow-hidden -mt-4">
      <SystemCyclesTable :cycles="cycles" :loading="isCyclesLoading" :system-id="systemId" />
    </div>
  </FlexLayout>
</template>
