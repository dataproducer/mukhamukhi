<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import GenericCard, { type GenericCardIcon } from '@/features/cards/GenericCard.vue'
import SanKey from '@/components/charts/SanKey.vue'
import { formatValue } from '@/utils/number'
import {
  useSystemCycleGroupList,
  type SystemCycleGroupList,
} from '@/api/system/useSystemCycleGroupList'
import { useSystemCycleGroupSummary } from '@/api/system/useSystemCycleGroupSummary'
import { formatHoursToTime } from '@/utils/time'
import CycleGroupsTable from './components/CycleTable.vue'
import {
  CHARGE_NODE_ID,
  DISCHARGED_NODE_ID,
  REMAINING_NODE_ID,
  UNUSED_NODE_ID,
  makeNodeOverrides,
  makeSankey,
} from '@/views/intelligence/features/cycle.helper'
import dayjs from '@/lib/dayjs'

type SankeyNode = { id: string; title: string }
type SankeyLink = { from: string; to: string; value: number }

const route = useRoute()
const cycleId = computed(() => {
  const id = Number(route.params.cycleId)
  return Number.isFinite(id) ? id : undefined
})

const { data: groupList, isLoading: isGroupListLoading } = useSystemCycleGroupList(cycleId)
const { data: groupSummary, isLoading: isGroupSummaryLoading } = useSystemCycleGroupSummary(cycleId)

type CardStat = { title: string; value: number | string; unit: string; icon: GenericCardIcon }

const sankeyCardStats = computed<CardStat[]>(() => [
  {
    title: 'Avg. Discharge Duration',
    value: formatHoursToTime(groupSummary.value?.avg_discharging_duration_hours),
    unit: '',
    icon: 'time',
  },
  {
    title: 'Plateau RTE',
    value: formatValue(groupSummary.value?.plateau_energy_efficiency, 2) ?? 0,
    unit: '%',
    icon: 'power',
  },
  {
    title: '0-100-0 RTE',
    value: formatValue(groupSummary.value?.efficiency, 2) ?? 0,
    unit: '%',
    icon: 'power',
  },
  // {
  //   title: 'Cycle Start/End Time (Hrs)',
  //   value: groupSummary.value?.start_time,
  //   unit: '',
  //   icon: 'time',
  // },
])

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

const cycleStartTime = computed(() => groupSummary.value?.start_time)
const cycleEndTime = computed(() => groupSummary.value?.end_time)

const formatCycleDate = (value?: string | null) => (value ? dayjs(value).format('MM/DD/YY') : '-')
const formatCycleTime = (value?: string | null) => (value ? dayjs(value).format('HH:mm') : '-')
</script>
<template>
  <FlexLayout class="contained grow gap-9 pt-8">
    <div class="w-full flex flex-col gap-6 lg:flex-row">
      <div class="w-full grow rounded-xl bg-white p-6dark:bg-gray-900">
        <div class="relative h-[490px] w-full">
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

      <div class="flex w-full shrink-0 flex-col justify-between lg:max-w-[270px]">
        <GenericCard
          v-for="card in sankeyCardStats"
          :key="card.title"
          :title="card.title"
          :icon="card.icon"
          :value="card.value"
          :unit="card.unit"
          :size="'sm'"
          :isLoading="isGroupSummaryLoading"
        />
        <GenericCard
          key="Start/End Cycle Time"
          title="Start/End Cycle Time"
          :size="'sm'"
          icon="time"
          :isLoading="isGroupSummaryLoading"
        >
          <template #value>
            <div class="flex flex-col text-left font-inter">
              <div class="flex gap-1 items-baseline">
                <span class="font-bold text-black text-4xl">{{
                  formatCycleTime(cycleStartTime)
                }}</span>
                <span class="text-sm text-midnight font-normal">{{
                  formatCycleDate(cycleStartTime)
                }}</span>
              </div>
              <div class="flex gap-1 items-baseline">
                <span class="font-bold text-black text-4xl">{{
                  formatCycleTime(cycleEndTime)
                }}</span>
                <span class="text-sm text-midnight font-normal">{{
                  formatCycleDate(cycleEndTime)
                }}</span>
              </div>
            </div>
          </template>
        </GenericCard>
      </div>
    </div>

    <div class="w-full flex grow flex-col overflow-hidden -mt-4">
      <CycleGroupsTable :groups="groupList" :loading="isGroupListLoading" />
    </div>
  </FlexLayout>
</template>
