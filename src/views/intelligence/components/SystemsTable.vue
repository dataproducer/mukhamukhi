<script setup lang="ts">
import { FullDataTable } from '@/features/full-data-table'

import { useFleetCycleList } from '@/api/fleet/useFleetCycleList'
import TriStat from './TriStat.vue'
import { formatValue } from '@/utils/number'
import MainCell from '@/features/full-data-table/MainCell.vue'
import { formatHoursToTime } from '@/utils/time'

const { data, isLoading } = useFleetCycleList()

const headers = [
  { key: 'system_name', label: 'Name' },
  // { key: 'state', label: 'State' },
  { key: 'cycle_count', label: 'Cycle Count' },
  { key: 'discharged_energy', label: 'Discharge Energy (kWh)' },
  { key: 'discharge_duration', label: 'Discharge Duration (Hrs)' },
  { key: 'zero_hundred', label: '0-100-0 RTE (%)' },
  { key: 'twenty_eighty', label: 'Plateau RTE (%)' },
  { key: 'temperature', label: 'Module Operating Temp. (°C)' },
]
</script>
<template>
  <FullDataTable :data="data" :headers="headers" itemKey="id" :loading="isLoading" v-if="data">
    <template #system_name="{ rowData }">
      <MainCell
        :label="rowData.system_name"
        :id="rowData.system_id"
        :url="`/intelligence/system/${rowData.system_id}`"
      >
        <div class="bg-eos-greenery h-2 w-2 rounded-full"></div>
        <div>{{ rowData.system_name }} ({{ rowData.customer_name }})</div>
      </MainCell>
    </template>

    <template #discharged_energy="{ rowData }">
      <div>{{ formatValue(Number(rowData.total_discharged_energy), 2) }}</div>
      <div>{{ formatValue(Number(rowData.total_discharged_energy_per_pbu), 2) }} / PBU</div>
    </template>

    <template #discharge_duration="{ rowData }">
      <TriStat
        :min="formatHoursToTime(Number(rowData.min_charging_duration_hours))"
        :avg="formatHoursToTime(Number(rowData.avg_charging_duration_hours))"
        :max="formatHoursToTime(Number(rowData.max_charging_duration_hours))"
      />
    </template>

    <template #zero_hundred="{ rowData }">
      <TriStat
        :min="`${rowData.min_efficiency ?? '-'} %`"
        :avg="`${rowData.avg_efficiency ?? '-'} %`"
        :max="`${rowData.max_efficiency ?? '-'} %`"
      />
    </template>

    <template #twenty_eighty="{ rowData }">
      <TriStat
        :min="`${rowData.min_plateau_energy_efficiency ?? '-'} %`"
        :avg="`${rowData.avg_plateau_energy_efficiency ?? '-'} %`"
        :max="`${rowData.max_plateau_energy_efficiency ?? '-'} %`"
      />
    </template>
    <template #temperature="{ rowData }">
      <TriStat
        :min="rowData.min_discharging_duration_hours"
        :avg="rowData.avg_discharging_duration_hours"
        :max="rowData.max_discharging_duration_hours"
      />
    </template>
  </FullDataTable>
</template>
