<script setup lang="ts">
import dayjs from '@/lib/dayjs'
import MainCell from '@/features/full-data-table/MainCell.vue'
import type { Header } from '@/components/DataTable'
import { formatValue } from '@/utils/number'
import type { SystemCycleList } from '@/api/system/useSystemCycleList'

const { cycles, loading, systemId } = defineProps<{
  cycles: SystemCycleList[] | undefined
  loading: boolean
  systemId?: number
}>()

const headers: Header[] = [
  { key: 'system_cycle_count', label: 'Cycle Number', sortByKey: 'system_cycle_count' },
  { key: 'start_time', label: 'Start Time', sortByKey: 'start_time' },
  { key: 'discharged_energy', label: 'Discharge Energy (kWh)', sortByKey: 'discharged_energy' },
  { key: 'zero_hundred', label: '0-100-0 RTE (%)', sortByKey: 'efficiency' },
  { key: 'twenty_eighty', label: 'Plateau RTE (%)', sortByKey: 'plateau_energy_efficiency' },
]

const formatCycleDate = (value: string) => dayjs(value).format('MMM DD, YYYY HH:mm')
</script>
<template>
  <DataTable
    :data="cycles || []"
    :headers="headers"
    itemKey="system_cycle_count"
    :loading="loading"
  >
    <template #filter><span></span></template>
    <template #system_cycle_count="{ rowData }">
      <MainCell
        :label="rowData.system_cycle_count"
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
      {{ rowData.plateau_energy_efficiency ?? '-' }}%
    </template>
  </DataTable>
</template>
