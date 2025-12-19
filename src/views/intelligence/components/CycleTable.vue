<script setup lang="ts">
import { FullDataTable } from '@/features/full-data-table'
import type { Header } from '@/components/DataTable'
import { formatValue } from '@/utils/number'
import type { SystemCycleGroupList } from '@/api/system/useSystemCycleGroupList'

const { groups, loading } = defineProps<{
  groups: SystemCycleGroupList[] | undefined
  loading: boolean
}>()

const headers: Header[] = [
  { key: 'group_name', label: 'Group Name', sortByKey: 'group_name' },
  { key: 'total_charged_energy', label: 'Charge Energy', sortByKey: 'total_charged_energy' },
  {
    key: 'total_discharged_energy',
    label: 'Discharge Energy',
    sortByKey: 'total_discharged_energy',
  },
  { key: 'avg_efficiency', label: '0-100-0 RTE', sortByKey: 'avg_efficiency' },
  {
    key: 'avg_plateau_energy_efficiency',
    label: 'Plateau RTE',
    sortByKey: 'avg_plateau_energy_efficiency',
  },
]
</script>
<template>
  <FullDataTable :data="groups || []" :headers="headers" itemKey="group_id" :loading="loading">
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

    <template #avg_plateau_energy_efficiency="{ rowData }">
      {{ rowData.avg_plateau_energy_efficiency ?? '-' }}%
    </template>
  </FullDataTable>
</template>
