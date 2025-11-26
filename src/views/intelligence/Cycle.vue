<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import GenericCard from '@/features/cards/GenericCard.vue'
import { FullDataTable } from '@/features/full-data-table'
import type { Header } from '@/components/DataTable'
import SanKey from '@/components/charts/SanKey.vue'
import { formatValue } from '@/utils/number'
import {
  useSystemCycleGroupList,
  type SystemCycleGroupList,
} from '@/api/system/useSystemCycleGroupList'
import { useSystemCycleGroupSummary } from '@/api/system/useSystemCycleGroupSummary'
import { formatHoursToTime } from '@/utils/time'
import {
  CHARGE_NODE_ID,
  DISCHARGED_NODE_ID,
  REMAINING_NODE_ID,
  UNUSED_NODE_ID,
  makeNodeOverrides,
  makeSankey,
} from '@/views/intelligence/features/cycle.helper'

type SankeyNode = { id: string; title: string }
type SankeyLink = { from: string; to: string; value: number }

const route = useRoute()
const cycleId = computed(() => {
  const id = Number(route.params.cycleId)
  return Number.isFinite(id) ? id : undefined
})

const { data: groupList, isLoading: isGroupListLoading } = useSystemCycleGroupList(cycleId)
const { data: groupSummary, isLoading: isGroupSummaryLoading } = useSystemCycleGroupSummary(cycleId)

type CardStat = { title: string; value: number | string; unit: string }

const sankeyCardStats = computed<CardStat[]>(() => [
  {
    title: 'Average Discharge Duration',
    value: formatHoursToTime(groupSummary.value?.avg_discharging_duration_hours),
    unit: '',
  },
  {
    title: '20-80-20 RTE %',
    value: formatValue(groupSummary.value?.efficiency_208020, 2) ?? 0,
    unit: '%',
  },
  {
    title: '0-100-0 RTE %',
    value: formatValue(groupSummary.value?.efficiency, 2) ?? 0,
    unit: '%',
  },
])

const cycleTableHeaders: Header[] = [
  { key: 'group_name', label: 'Group Name', sortByKey: 'group_name' },
  { key: 'total_charged_energy', label: 'Charge Energy', sortByKey: 'total_charged_energy' },
  {
    key: 'total_discharged_energy',
    label: 'Discharge Energy',
    sortByKey: 'total_discharged_energy',
  },
  { key: 'avg_efficiency', label: '0-100-0 RTE', sortByKey: 'avg_efficiency' },
  { key: 'avg_efficiency_208020', label: '20-80-20 RTE', sortByKey: 'avg_efficiency_208020' },
]

const chartHeight = 430
const sankeyColors = ['#7ACC00', '#ADE45C', '#B7F0A5', '#00A45B', '#C7D500', '#D9DADD', '#CAD2E1']
const formatSankeyValue = (value: number) =>
  `${formatValue(Number.isFinite(value) ? value : 0, 0)} kWh`

const sourceNodeColor = '#7ACC00'

const resolveGroupName = (group: SystemCycleGroupList, index: number) =>
  group.group_name?.trim() || `Group ${group.group_id ?? index + 1}`

const sankeySources = computed(() =>
  (groupList.value ?? []).map((group, index) => {
    const id = `group-${group.group_id ?? index}`
    return {
      id,
      title: resolveGroupName(group, index),
      chargeEnergy: group.total_charged_energy,
    }
  }),
)

const sankeyLinks = computed<SankeyLink[]>(() => {
  const groups = sankeySources.value.map(({ id, chargeEnergy }) => ({
    id,
    chargeEnergy,
  }))

  return makeSankey(groups, {
    dischargedEnergy: groupSummary.value?.total_discharged_energy,
    remainingEnergy: groupSummary.value?.remaining_energy,
    unusedEnergy: groupSummary.value?.unused_energy,
  })
})

const sankeyNodes = computed<SankeyNode[]>(() => {
  const labelsById = new Map<string, string>()

  sankeySources.value.forEach((node) => labelsById.set(node.id, node.title))
  labelsById.set(CHARGE_NODE_ID, 'Charge Energy')
  labelsById.set(DISCHARGED_NODE_ID, 'Discharged Energy')
  labelsById.set(REMAINING_NODE_ID, 'Remaining Energy')
  labelsById.set(UNUSED_NODE_ID, 'Unused Energy')

  const uniques = new Set<string>()
  sankeyLinks.value.forEach((link) => {
    uniques.add(link.from)
    uniques.add(link.to)
  })

  return Array.from(uniques).map((id) => ({ id, title: labelsById.get(id) ?? id }))
})

const sankeyNodeColorOverrides = computed(() =>
  makeNodeOverrides(
    sankeySources.value.map((node) => node.id),
    sourceNodeColor,
  ),
)
</script>
<template>
  <FlexLayout class="contained grow gap-9 pt-8">
    <div class="w-full flex flex-col gap-6 lg:flex-row">
      <div
        class="w-full grow rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-900"
      >
        <div class="relative h-[430px] w-full">
          <SanKey
            class="absolute inset-0"
            :nodes="sankeyNodes"
            :links="sankeyLinks"
            :height="chartHeight"
            :colors="sankeyColors"
            :value-formatter="formatSankeyValue"
            :node-color-overrides="sankeyNodeColorOverrides"
          />
        </div>
      </div>

      <div class="flex w-full shrink-0 flex-col gap-4 lg:max-w-xs">
        <GenericCard
          v-for="card in sankeyCardStats"
          :key="card.title"
          :title="card.title"
          :value="card.value"
          :unit="card.unit"
          :isLoading="isGroupSummaryLoading"
        />
      </div>
    </div>

    <div class="w-full flex grow flex-col overflow-hidden -mt-4">
      <FullDataTable
        :data="groupList || []"
        :headers="cycleTableHeaders"
        item-key="group_id"
        :loading="isGroupListLoading"
      >
        <template #filter><span></span></template>

        <template #group_name="{ rowData }">
          {{ rowData.group_name }}
        </template>

        <template #total_charged_energy="{ rowData }">
          {{ formatValue(Number(rowData.total_charged_energy), 2) }} kWh
        </template>

        <template #total_discharged_energy="{ rowData }">
          {{ formatValue(Number(rowData.total_discharged_energy), 2) }} kWh
        </template>

        <template #avg_efficiency="{ rowData }"> {{ rowData.avg_efficiency ?? '-' }}% </template>

        <template #avg_efficiency_208020="{ rowData }">
          {{ rowData.avg_efficiency_208020 ?? '-' }}%
        </template>
      </FullDataTable>
    </div>
  </FlexLayout>
</template>
