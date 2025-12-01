<script setup lang="ts">
import { computed } from 'vue'
import { FullTableTrend } from '@/features/full-table-trend'
import DateInterval from '@/features/date-interval/DateInterval.vue'
import BucketDropdown from '@/features/date-interval/BucketDropdown.vue'
import { SwitchView, useSwitchView } from '@/features/switch-view'

import { useGroupSummary, useGroupTrend, useGroupList } from '@/api'
import { GroupCard, TempCard, PowerCard, GlobalEnergyCard, SocCard } from '@/features/cards'

import {
  MainCell,
  GlobalEnergyCell,
  type GlobalEnergyCellData,
  StatusCell,
  type StatusCellStatus,
  TempCell,
  PowerCell,
} from '@/features/full-data-table/'

import { useDateInterval } from '@/features/date-interval/useDateInterval'
import { useBreadcrumbsStore } from '@/views/analysis/features/breadcrumbs/useBreadcrumbsStore'
import { GroupPlot } from '@/features/plots'
import { usePlotMeasuresUrlSync, usePlotSwitchesUrlSync } from '@/features/plots/hooks'
import { type TrendTypes } from '@/api/types'

const store = useBreadcrumbsStore()
const systemId = computed(() => store.levelIds.system)
const groupId = computed(() => store.levelIds.group)

const { view } = useSwitchView()

const { data: summary, isLoading: isSummaryLoading } = useGroupSummary(groupId)

const { trends, isLoading: isTrendsLoading } = useGroupTrend(systemId, groupId)

const { data: list } = useGroupList(systemId, groupId)

const dateInterval = useDateInterval()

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

const headers = computed(() => [
  {
    key: 'parent_name',
    label: list.value?.[0]?.parent_type || '',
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

  { key: 'status', label: 'Status', sortByKey: 'status' },
])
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
        <template #parent_name="{ rowData }">
          <MainCell
            :label="rowData.parent_name"
            :id="`customer/${rowData.group_id}`"
            :url="`/analysis/${rowData.is_leaf ? 'group' : 'groups'}/${rowData.group_id}`"
          />
        </template>

        <template #totalEnergy="{ rowData }">
          <GlobalEnergyCell :data="rowData as unknown as GlobalEnergyCellData" />
        </template>
        <template #status="{ rowData }">
          <StatusCell :status="rowData.status as unknown as StatusCellStatus" />
        </template>

        <template #avg_soc="{ rowData }"> {{ rowData.avg_soc }} % </template>

        <template #avg_temp="{ rowData }">
          <TempCell :value="rowData.avg_temp" />
        </template>

        <template #sum_power="{ rowData }">
          <PowerCell :value="rowData.sum_power" />
        </template>

        <template #trend>
          <TrendChart
            class="h-full"
            :data="trends"
            :metrics="
              dateInterval.bucket.value !== 'minute'
                ? ['temp', 'soc', 'discharge_duration', 'energy_discharged']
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
        :measurements="
          ['temp', 'soc', dateInterval.bucket.value === 'daily' && 'energy_discharged'].filter(
            Boolean,
          ) as TrendTypes[]
        "
        :is-loading="isTrendsLoading"
      />

      <!-- group plot-->
      <GroupPlot v-if="view === 'plot'" />
    </div>
  </FlexLayout>
</template>
