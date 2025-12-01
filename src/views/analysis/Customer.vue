<script setup lang="ts">
import { computed } from 'vue'

import { formatValue } from '@/utils/number'

import DateInterval from '@/features/date-interval/DateInterval.vue'
import BucketDropdown from '@/features/date-interval/BucketDropdown.vue'
import { SwitchView, useSwitchView } from '@/features/switch-view'

import { useCustomerSummary, useSystemsList, useCustomerTrends } from '@/api'

import { FullTableTrend } from '@/features/full-table-trend'

import { useBreadcrumbsStore } from '@/views/analysis/features/breadcrumbs/useBreadcrumbsStore'

import {
  MainCell,
  GlobalEnergyCell,
  type GlobalEnergyCellData,
  SocCell,
  AverageDurationCell,
  type StatusCellStatus,
  StatusCell,
} from '@/features/full-data-table/'

import {
  SystemsCard,
  GlobalEnergyCard,
  AverageDurationCard,
  SocCard,
  NameplateEnergyCard,
} from '@/features/cards'
import { CustomerPlot } from '@/features/plots'
import { usePlotMeasuresUrlSync, usePlotSwitchesUrlSync } from '@/features/plots/hooks'

import { useDateInterval } from '@/features/date-interval/useDateInterval'

const dateInterval = useDateInterval()

// const route = useRoute()
const store = useBreadcrumbsStore()
const customerId = computed(() => store.levelIds.customer)
const { view } = useSwitchView()

// const customerId = computed(() => Number(route.params.customerId))

const { data: summary, isLoading: isSummaryLoading } = useCustomerSummary(customerId)
const { data: list } = useSystemsList(customerId)

const headers = [
  { key: 'system_name', label: 'System Name', sortByKey: 'system_name', colgroup: 'w-[15%]' },
  { key: 'count_string', label: 'Strings', sortByKey: 'count_string', colgroup: 'w-[15%]' },
  { key: 'totalEnergy', label: 'Total Energy', sortByKey: 'totalEnergy', colgroup: 'w-[15%]' },
  {
    key: 'avg_duration',
    label: 'Average Duration',
    sortByKey: 'averageDuration',
    colgroup: 'w-[15%]',
  },
  { key: 'avg_soc', label: 'SoC', sortByKey: 'avg_soc', colgroup: 'w-[15%]' },
  { key: 'status', label: 'Status', sortByKey: 'status', colgroup: 'w-[15%]' },
]

const { trends, isLoading: isTrendsLoading } = useCustomerTrends(customerId)

// Plot controls
const { measure1, overlay, availableMeasures, overlayOptions } = usePlotMeasuresUrlSync()
const { singlePointHover, showDots } = usePlotSwitchesUrlSync()

const availableMeasures1 = computed(() => {
  const filtered = availableMeasures.filter((m) => m.value === null || m.value !== overlay.value)
  return filtered
})

const overlayOptionsForSelect = computed(
  () =>
    overlayOptions.map((option) => ({
      label: option.label,
      value: option.value,
    })) as { label: string; value: string | null }[],
)
</script>

<template>
  <NavBar>
    <div class="flex gap-4">
      <template v-if="view === 'table'">
        <DateInterval />
      </template>
      <template v-if="view === 'trend'">
        <DateInterval />
        <BucketDropdown />
      </template>
      <template v-if="view === 'plot'">
        <DateInterval />
        <BucketDropdown />
        <div class="flex gap-2">
          <Select :options="availableMeasures1" v-model="measure1" label="Measure 1" />
          <Select :options="overlayOptionsForSelect" v-model="overlay" label="Overlay" />
        </div>

        <div class="flex gap-4">
          <Switch v-model:checked="showDots"> Show Dots</Switch>
          <Switch v-model:checked="singlePointHover"> Single Point Hover</Switch>
        </div>
      </template>
    </div>
    <SwitchView :views="['table', 'trend', 'plot']" />
  </NavBar>
  <FlexLayout class="contained grow gap-9 pt-8">
    <div class="w-full flex gap-4 overflow-hidden" v-if="view !== 'plot'">
      <SystemsCard
        :systems="summary?.count_system"
        :isLoading="isSummaryLoading"
        class="w-[20%] flex-1"
      />
      <!-- <StringsCard
        :strings="summary?.count_string"
        :active="summary?.count_string_active"
        :inactive="summary?.count_string_inactive"
        :isLoading="isSummaryLoading"
        class="w-[20%] flex-1"
      /> -->

      <GlobalEnergyCard
        :charging="summary?.global_charge_energy"
        :discharging="summary?.global_discharge_energy"
        :globalRuntime="summary?.global_run_time_hours"
        :isLoading="isSummaryLoading"
        class="w-[20%] flex-1"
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
        class="w-[20%] flex-1"
      />

      <SocCard
        :average="summary?.avg_soc"
        :min="summary?.min_soc"
        :max="summary?.max_soc"
        :isLoading="isSummaryLoading"
        class="w-[20%] flex-1"
      />
    </div>

    <div class="w-full flex grow flex-col overflow-hidden">
      <FullTableTrend
        v-if="view === 'table'"
        :data="list || []"
        :headers="headers"
        itemKey="customer_name"
      >
        <template #system_name="{ rowData }">
          <MainCell
            :label="rowData.system_name"
            :id="rowData.system_id"
            :url="`/analysis/system/${rowData.system_id}`"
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
          <TrendChart
            class="h-full"
            :data="trends"
            :measurements="['temp', 'soc', 'discharge_duration', 'energy_discharged']"
            :is-loading="isTrendsLoading"
          />
        </template>
      </FullTableTrend>

      <TrendChart
        v-if="view === 'trend'"
        class="max-h-full grow overflow-hidden"
        :data="trends"
        :measurements="
          dateInterval.bucket.value === 'daily'
            ? ['temp', 'soc', 'energy_discharged']
            : ['temp', 'soc']
        "
        :is-loading="isTrendsLoading"
      />

      <CustomerPlot v-if="view === 'plot'" />
    </div>
  </FlexLayout>
</template>
