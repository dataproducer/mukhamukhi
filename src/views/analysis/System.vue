<script setup lang="ts">
import { computed } from 'vue'

import { SwitchView, useSwitchView } from '@/features/switch-view'

import { useSystemSummary, useGroupList, useSystemTrends } from '@/api'

import { type Header } from '@/components/DataTable'

import { useBreadcrumbsStore } from '@/views/analysis/features/breadcrumbs/useBreadcrumbsStore'

import {
  MainCell,
  GlobalEnergyCell,
  type GlobalEnergyCellData,
  StatusCell,
  type StatusCellStatus,
  TempCell,
  PowerCell,
} from '@/features/full-data-table/'

import {
  GroupCard,
  GlobalEnergyCard,
  AverageDurationCard,
  SocCard,
  NameplateEnergyCard,
} from '@/features/cards'
import { SystemPlot } from '@/features/plots'
import { usePlotMeasuresUrlSync, usePlotSwitchesUrlSync } from '@/features/plots/hooks'
import DateInterval from '@/features/date-interval/DateInterval.vue'
import BucketDropdown from '@/features/date-interval/BucketDropdown.vue'
import FullDataTable from '@/features/full-data-table/FullDataTable.vue'
import { type TrendTypes } from '@/api/types'

import { useDateInterval } from '@/features/date-interval/useDateInterval'

const dateInterval = useDateInterval()

const store = useBreadcrumbsStore()
const systemId = computed(() => store.levelIds.system)
const { view } = useSwitchView()

const { data: summary, isLoading: isSummaryLoading } = useSystemSummary(systemId)
const { data: list } = useGroupList(systemId)

const headers = computed((): Header[] => [
  {
    key: 'parent_name',
    label: list.value?.[0].parent_type || '',
    sortByKey: 'parent_name',
  },
  { key: 'count_string', label: 'Strings', sortByKey: 'count_string' },
  {
    key: 'totalEnergy',
    label: 'Total Energy',
    sortByKey: 'sum_discharge_energy',
  },
  {
    key: 'sum_power',
    label: 'Power',
    sortByKey: 'sum_power',
  },
  { key: 'avg_temp', label: 'Temp', sortByKey: 'avg_temp' },
  { key: 'avg_soc', label: 'SoC', sortByKey: 'avg_soc' },
  // { key: 'avg_soh', label: 'SoH', sortByKey: 'avg_soh' },
  { key: 'status', label: 'Status', sortByKey: 'status' },
])
// const isGroupLeaf = computed(() => list.value?.[0].is_leaf || false)

const { trends, isLoading: isTrendsLoading } = useSystemTrends(systemId)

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
      <GroupCard
        :child_group_name="summary?.child_group_name"
        :child_count="summary?.count_child"
        :isLoading="isSummaryLoading"
        class="w-[20%] flex-1"
      />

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
      <FullDataTable
        v-if="view === 'table'"
        :data="list || []"
        :headers="headers"
        itemKey="customer_name"
      >
        <template #parent_name="{ rowData }">
          <MainCell
            :label="rowData.parent_name"
            :id="rowData.group_id"
            :url="`/analysis/${rowData.is_leaf ? 'group' : 'groups'}/${rowData.group_id}`"
          />
        </template>

        <template #totalEnergy="{ rowData }">
          <GlobalEnergyCell :data="rowData as unknown as GlobalEnergyCellData" />
        </template>

        <template #status="{ rowData }">
          <StatusCell :status="rowData.status as unknown as StatusCellStatus" />
        </template>

        <template #avg_temp="{ rowData }">
          <TempCell :value="rowData.avg_temp" />
        </template>

        <template #avg_soc="{ rowData }"> {{ rowData.avg_soc }} % </template>

        <template #sum_power="{ rowData }"> <PowerCell :value="rowData.sum_power" /> </template>
      </FullDataTable>

      <TrendChart
        v-if="view === 'trend'"
        class="max-h-full grow overflow-hidden"
        :data="trends"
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
        :is-loading="isTrendsLoading"
      />

      <SystemPlot v-if="view === 'plot'" />
    </div>
  </FlexLayout>
</template>
