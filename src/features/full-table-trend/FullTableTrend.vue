<script setup lang="ts" generic="T extends DataItem">
import { computed, getCurrentInstance } from 'vue'
import { useSwitchView } from '@/features/switch-view'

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
  }>(),
  {
    page: 1,
    total: 0,
    perPage: 10,
  },
)

const { setFilter, filteredRecords, resetFilter } = useDataTable(computed(() => props.data))

const instance = getCurrentInstance()
const slots = instance?.slots || {}
const { view } = useSwitchView()
</script>

<template>
  <div class="w-full flex grow flex-col overflow-hidden">
    <transition name="fade" mode="out-in">
      <div class="h-10 flex items-center justify-between" v-if="view === 'table'">
        <slot name="filter">
          <div>
            <DataTableFilter @filter="setFilter" @reset="resetFilter" v-if="view === 'table'" />
          </div>
        </slot>
      </div>
    </transition>

    <transition name="fade" mode="out-in">
      <div v-if="view === 'table'" class="mt-6 grow overflow-hidden">
        <div class="h-full flex flex-col overflow-hidden">
          <div class="grow overflow-hidden">
            <div
              class="h-full overflow-auto border-[.5px] border-border dark:border-gray-500 rounded"
            >
              <DataTable :data="filteredRecords" :headers="headers" :item-key="itemKey" class="">
                <!-- Pass dynamic templates for rows to DataTable -->
                <template v-for="(slot, name) in slots" #[name]="slotProps">
                  <slot :name="name" v-bind="slotProps || {}"></slot>
                </template>
              </DataTable>
            </div>
          </div>

          <div class="mt-6 flex-none text-right" v-if="total > perPage">
            <slot name="pagination">
              <DataTablePagination
                :page="props.page"
                :total="120"
                :per-page="props?.perPage || 10"
              />
            </slot>
          </div>
        </div>
      </div>
      <template v-else>
        <div class="max-h-full grow overflow-hidden">
          <slot name="trend"></slot>
        </div>
      </template>
    </transition>
  </div>
</template>
