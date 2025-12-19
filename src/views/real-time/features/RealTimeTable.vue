<script setup lang="ts">
import { RouterLink } from 'vue-router'

import { FullDataTable } from '@/features/full-data-table'
import { DataTableFilter } from '@/components/DataTable'
import StatusPill from '@/views/overview/features/StatusPill.vue'
import MainCell from '@/features/full-data-table/MainCell.vue'

type Status = 'Charging' | 'Resting' | 'Discharging'

type Row = {
  system_id: number
  system_name: string
  customer_name: string
  status: Status
  currentPower: string
  energyToday: string
  alerts: number
  url: string
}

const rows: Row[] = [
  {
    system_id: 1,
    system_name: 'Mt Holly',
    customer_name: 'Duke Energy',
    status: 'Charging',
    currentPower: '450 kW',
    energyToday: '1,678.1 kWh',
    alerts: 0,
    url: '/systems/165',
  },
  {
    system_id: 2,
    system_name: 'Torrecillas Energy Storage',
    customer_name: 'Duke Energy',
    status: 'Charging',
    currentPower: '1,201 kW',
    energyToday: '14,610 kWh',
    alerts: 0,
    url: '/systems/165',
  },
  {
    system_id: 3,
    system_name: 'Detroit Arsenal',
    customer_name: 'DoD',
    status: 'Resting',
    currentPower: '300 kW',
    energyToday: '6,176 kWh',
    alerts: 0,
    url: '/systems/165',
  },
  {
    system_id: 4,
    system_name: 'PSE&G',
    customer_name: 'PSE&G',
    status: 'Charging',
    currentPower: '150 kW',
    energyToday: '175 kWh',
    alerts: 0,
    url: '/systems/165',
  },
  {
    system_id: 5,
    system_name: 'Caldwell Solar',
    customer_name: 'Caldwell',
    status: 'Discharging',
    currentPower: '0 kW',
    energyToday: '0 kWh',
    alerts: 3,
    url: '/systems/165',
  },
  {
    system_id: 6,
    system_name: 'Asheville',
    customer_name: 'Duke Energy',
    status: 'Charging',
    currentPower: '601 kW',
    energyToday: '2,400.5 kWh',
    alerts: 0,
    url: '/systems/165',
  },
]

const headers = [
  { key: 'name', label: 'System Name' },
  { key: 'status', label: 'Status' },
  { key: 'currentPower', label: 'Current Power' },
  { key: 'energyToday', label: 'Energy Today' },
  { key: 'alerts', label: 'Alerts' },
  { key: 'action', label: 'Action' },
]
</script>

<template>
  <FullDataTable :data="rows" :headers="headers" itemKey="id">
    <template #filter>
      <DataTableFilter />
    </template>

    <template #name="{ rowData }">
      <MainCell
        :label="rowData.system_name"
        :id="rowData.system_id"
        :url="`/intelligence/system/${rowData.system_id}`"
      >
        <div class="bg-eos-greenery h-2 w-2 rounded-full"></div>
        <div>{{ rowData.system_name }} ({{ rowData.customer_name }})</div>
      </MainCell>
    </template>

    <template #status="{ rowData }">
      <span class="w-fit">
        <StatusPill :status="rowData.status as Status" />
      </span>
    </template>

    <template #currentPower="{ rowData }">
      <span class="text-sm text-foreground">{{ rowData.currentPower }}</span>
    </template>

    <template #energyToday="{ rowData }">
      <span class="text-sm text-foreground">{{ rowData.energyToday }}</span>
    </template>

    <template #alerts="{ rowData }">
      <span
        v-if="!!(rowData.alerts as Number)"
        class="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-rose-100 px-2 text-xs font-semibold text-rose-700"
      >
        {{ rowData.alerts }}
      </span>
      <span v-else class="text-gray-400">-</span>
    </template>

    <template #action="{ rowData }">
      <RouterLink
        :to="rowData.url as string"
        class="text-sm font-semibold text-eos-forest dark:text-eos-greenery"
      >
        View details →
      </RouterLink>
    </template>
  </FullDataTable>
</template>
