<script setup lang="ts">
import dayjs from '@/lib/dayjs'
import { FullDataTable } from '@/features/full-data-table'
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
  { key: 'cycle_id', label: 'Cycle ID', sortByKey: 'cycle_id' },
  { key: 'start_time', label: 'Start Time', sortByKey: 'start_time' },
  { key: 'discharged_energy', label: 'Discharge Energy (kWh)', sortByKey: 'discharged_energy' },
  { key: 'zero_hundred', label: '0-100-0 RTE (%)', sortByKey: 'efficiency' },
  { key: 'twenty_eighty', label: '20-80-20 RTE (%)', sortByKey: 'efficiency_208020' },
]

const formatCycleDate = (value: string) => dayjs(value).format('MMM DD, YYYY HH:mm')
</script>
<template>
  <FullDataTable :data="cycles || []" :headers="headers" itemKey="cycle_id" :loading="loading">
    <template #filter><span></span></template>
    <template #cycle_id="{ rowData }">
      <MainCell
        :label="rowData.cycle_id"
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

    <template #twenty_eighty="{ rowData }"> {{ rowData.efficiency_208020 ?? '-' }}% </template>
  </FullDataTable>
</template>
