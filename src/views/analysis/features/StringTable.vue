<script setup lang="ts">
import { computed } from 'vue'
// import { useGroupMeta } from '@/api'
import { useStringList } from '@/api'
import { FullTableTrend } from '@/features/full-table-trend'
import { useRoute } from 'vue-router'

import { MainCell, SocCell } from '@/features/full-data-table/'

const route = useRoute()
const groupId = computed(() => Number(route.params.groupId[route.params.groupId.length - 1]))

const { data: list } = useStringList(groupId)

const headers = [
  { key: 'string_name', label: 'String', sortByKey: 'string_name', colgroup: 'w-[15%]' },
  { key: 'avg_temp', label: 'Temperature', sortByKey: 'avg_temp', colgroup: 'w-[15%]' },
  { key: 'sum_voltage', label: 'Voltage', sortByKey: 'sum_voltage', colgroup: 'w-[15%]' },
  { key: 'avg_soc', label: 'SoC', sortByKey: 'avg_soc', colgroup: 'w-[15%]' },
]
</script>
<template>
  <FullTableTrend :data="list || []" :headers="headers" itemKey="stringid">
    <template #string_name="{ rowData }">
      <MainCell :label="rowData.string_name" :id="`string/${rowData.string_id}`" />
    </template>
    <template #avg_soc="{ rowData }">
      <SocCell :value="rowData.avg_soc" />
    </template>
    <template #trend>
      <slot name="trend"></slot>
    </template>
  </FullTableTrend>
</template>
