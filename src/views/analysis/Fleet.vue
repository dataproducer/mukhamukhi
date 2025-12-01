<script setup lang="ts">
import { computed } from 'vue'
// import DateRange from '@/features/date-range/DateRange.vue'
import { formatValue } from '@/utils/number'
import DateInterval from '@/features/date-interval/DateInterval.vue'

import { useFleetSummary, useFleetList, useFleetTrends } from '@/api'
const { trends, isLoading: isTrendsLoading } = useFleetTrends()
import { SwitchView, useSwitchView } from '@/features/switch-view'
import BucketDropdown from '@/features/date-interval/BucketDropdown.vue'

import {
  MainCell,
  GlobalEnergyCell,
  type GlobalEnergyCellData,
  StatusCell,
  type StatusCellStatus,
  SocCell,
  AverageDurationCell,
} from '@/features/full-data-table/'

import { FullTableTrend } from '@/features/full-table-trend'
import {
  SystemsCard,
  GlobalEnergyCard,
  AverageDurationCard,
  SocCard,
  NameplateEnergyCard,
} from '@/features/cards'

import { useRoute } from 'vue-router'
import { redirectToAllowedView } from '@/utils/view'

import { useDateInterval } from '@/features/date-interval/useDateInterval'

const dateInterval = useDateInterval()

redirectToAllowedView(['table', 'trend'])

const { view } = useSwitchView()

const route = useRoute()
const parentPath = computed(() => route.path.replace(/\/$/, ''))

const { data: summary, isLoading: isSummaryLoading } = useFleetSummary()
const { data: list } = useFleetList()
const customerCount = computed(() => summary.value?.count_customer || 0)

const headers = computed(() => {
  const ret = [
    {
      key: 'customer_name',
      label: 'Customer Name',
      sortByKey: 'customer_name',
      colgroup: 'w-[15%]',
    },
    { key: 'system_name', label: 'System Name', sortByKey: 'system_name', colgroup: 'w-[15%]' },
    {
      key: 'totalEnergy',
      label: 'Total Energy',
      sortByKey: 'discharge_energy',
      colgroup: 'w-[15%]',
    },
    {
      key: 'avg_duration',
      label: 'Average Duration',
      sortByKey: 'avg_duration',
      colgroup: 'w-[15%]',
    },
    { key: 'avg_soc', label: 'SoC', sortByKey: 'avg_soc', colgroup: 'w-[15%]' },
    { key: 'status', label: 'Status', sortByKey: 'status', colgroup: 'w-[15%]' },
  ]
  if (customerCount.value < 2) {
    ret.splice(0, 1)
  }
  return ret
})
</script>
<template>
  <NavBar>
    <div class="flex gap-4">
      <DateInterval />
      <BucketDropdown v-if="view !== 'table'" />
    </div>
    <!-- <DateRange /> -->
    <SwitchView :views="['table', `trend`]" />
  </NavBar>
  <FlexLayout class="contained grow gap-9 pt-8">
    <div class="w-full flex gap-4">
      <SystemsCard
        :systems="summary?.count_system"
        :customers="summary?.count_customer"
        :isLoading="isSummaryLoading"
        class="flex-1"
      />

      <GlobalEnergyCard
        :charging="summary?.global_charge_energy"
        :discharging="summary?.global_discharge_energy"
        :globalRuntime="summary?.global_run_time_hours"
        :isLoading="isSummaryLoading"
        class="flex-1"
      />

      <NameplateEnergyCard
        :sum="summary?.sum_nameplate"
        :total="summary?.total_stored_energy"
        :isLoading="isSummaryLoading"
        class="flex-1"
      />

      <AverageDurationCard
        :averageDuration="summary?.average_discharge_duration"
        :lessThan4="summary?.discharge_percentage_less_4"
        :between4And6="summary?.discharge_percentage_between_4_6"
        :between6And10="summary?.discharge_percentage_between_6_10"
        :greaterThan10="summary?.discharge_percentage_greater_10"
        :isLoading="isSummaryLoading"
        class="flex-1"
      />
      <SocCard
        :average="summary?.avg_soc"
        :min="summary?.min_soc"
        :max="summary?.max_soc"
        :isLoading="isSummaryLoading"
        class="flex-1"
      />
    </div>

    <FullTableTrend :data="list || []" :headers="headers" itemKey="customer_name">
      <template #customer_name="{ rowData }">
        <MainCell :label="rowData.customer_name" :id="`customer/${rowData.customer_id}`" />
      </template>
      <template #system_name="{ rowData }">
        <MainCell
          :label="rowData.system_name"
          :id="rowData.system_id"
          :url="`${parentPath}/system/${rowData.system_id}`"
        />
      </template>
      <template #totalEnergy="{ rowData }">
        <GlobalEnergyCell :data="rowData as unknown as GlobalEnergyCellData" />
      </template>
      <template #status="{ rowData }">
        <StatusCell :status="rowData.status as unknown as StatusCellStatus" />
      </template>
      <template #avg_duration="{ rowData }">
        <AverageDurationCell :value="formatValue(Number(rowData?.avg_duration)) ?? ''" />
      </template>
      <template #avg_soc="{ rowData }">
        <SocCell :value="rowData.avg_soc" />
      </template>

      <template #trend>
        <!-- <FleetTrend /> -->
        <TrendChart
          class="h-full"
          :data="trends"
          :measurements="
            dateInterval.bucket.value === 'daily'
              ? ['temp', 'soc', 'energy_discharged']
              : ['temp', 'soc']
          "
          :is-loading="isTrendsLoading"
        />
      </template>
    </FullTableTrend>
  </FlexLayout>
</template>
