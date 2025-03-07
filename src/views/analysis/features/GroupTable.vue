<script setup lang="ts">
import { computed } from 'vue'

import { useGroupList, useGroupMeta } from '@/api'
import { FullTableTrend } from '@/features/full-table-trend'
import { useRoute } from 'vue-router'
import { formatValue } from '@/utils/number'

import {
  MainCell,
  GlobalEnergyCell,
  type GlobalEnergyCellData,
  StatusCell,
  type StatusCellStatus,
} from '@/features/full-data-table/'

const route = useRoute()

const groupId = computed(() => Number(route.params.groupId[route.params.groupId.length - 1]))
const systemId = computed(() => Number(route.params.systemId))

const { data: meta } = useGroupMeta(systemId, groupId)

const { data: list } = useGroupList(systemId, groupId)

const headers = computed(() => [
  {
    key: 'parent_name',
    label: meta.value?.l1_group_name || '',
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
  { key: 'avg_soh', label: 'SoH', sortByKey: 'avg_soh' },
  { key: 'status', label: 'Status', sortByKey: 'status' },
])
</script>
<template>
  <FullTableTrend :data="list || []" :headers="headers" itemKey="customer_name">
    <template #parent_name="{ rowData }">
      <MainCell :label="rowData.parent_name" :id="`${rowData.group_id}`" />
    </template>

    <template #totalEnergy="{ rowData }">
      <GlobalEnergyCell :data="rowData as unknown as GlobalEnergyCellData" />
    </template>
    <template #status="{ rowData }">
      <StatusCell :status="rowData.status as unknown as StatusCellStatus" />
    </template>

    <template #avg_soc="{ rowData }"> {{ rowData.avg_soc }} % </template>

    <template #sum_power="{ rowData }">
      {{ formatValue(Number(rowData.sum_power)) }}
    </template>

    <template #trend>
      <slot name="trend"></slot>
    </template>
  </FullTableTrend>
</template>
