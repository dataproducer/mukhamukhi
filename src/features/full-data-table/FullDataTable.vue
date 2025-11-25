<script setup lang="ts" generic="T extends DataItem">
import { computed, getCurrentInstance } from 'vue'

import {
  type DataItem,
  type Header,
  //type SortItem,
  DataTable,
  DataTableFilter,
  DataTablePagination,
  useDataTable,
} from '@/components/DataTable'

const props = withDefaults(
  defineProps<{
    data: T[]
    headers: Header[]
    itemKey: string
    page?: number
    total?: number
    perPage?: number
    loading?: boolean
  }>(),
  {
    page: 1,
    total: 0,
    perPage: 10,
    loading: false,
  },
)

const { setFilter, filteredRecords, resetFilter } = useDataTable<T>(computed(() => props.data))
const instance = getCurrentInstance()
const slots = instance?.slots || {}
</script>

<template>
  <div class="w-full flex grow flex-col overflow-hidden">
    <div>
      <slot name="filter">
        <DataTableFilter @filter="setFilter" @reset="resetFilter" />
      </slot>
    </div>
    <div class="mt-6 grow overflow-hidden">
      <div class="h-full overflow-auto border-[.5px] border-border dark:border-gray-500 rounded">
        <DataTable
          :data="filteredRecords"
          :headers="headers"
          :item-key="itemKey"
          :loading="loading"
          class=""
        >
          <!-- Pass dynamic templates for rows to DataTable -->
          <template v-for="(slot, name) in slots" #[name]="slotProps">
            <slot :name="name" v-bind="slotProps || {}"></slot>
          </template>
        </DataTable>
      </div>
    </div>
    <div class="mt-6 text-right" v-if="total > perPage">
      <slot name="pagination">
        <DataTablePagination :page="props.page" :total="120" :per-page="props?.perPage || 10" />
      </slot>
    </div>
  </div>
</template>
