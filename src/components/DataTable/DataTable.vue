<script setup lang="ts" generic="T extends DataItem">
import { computed, getCurrentInstance } from 'vue'
import { titleCase } from '@/utils/text'
import { resolvePath } from '@/utils/object'
import type { DataItem, Header, SortItem } from './types'

const props = defineProps<{
  data: T[]
  itemKey: keyof T
  headers?: Header[]
  hideOnMobile?: string[]
  alternateRowFill?: boolean
  loading?: boolean
}>()

const sortByModel = defineModel<SortItem>('sortBy')

const emit = defineEmits<{
  edit: [item: T]
  delete: [item: T]
  rowClick: [item: T]
}>()

const canDelete = getCurrentInstance()?.vnode.props?.onDelete !== undefined
const canEdit = getCurrentInstance()?.vnode.props?.onEdit !== undefined
const rowClick = getCurrentInstance()?.vnode.props?.onRowClick !== undefined

const resolvedHeaders = computed(() => {
  let headers: Header[] = []
  if (props.headers && props.headers.length > 0) {
    headers = [...props.headers]
  } else if (props.data.length > 0) {
    headers = Object.keys(props.data[0]!).map((key) => ({
      key,
      label: titleCase(key),
    }))
  }

  if (canEdit || canDelete) {
    headers.push({ key: 'actions', label: '' })
  }
  return headers
})

const sortBy = computed<SortItem>(() => {
  return (
    sortByModel.value ?? {
      key: resolvedHeaders.value[0]?.sortByKey ?? resolvedHeaders.value[0]?.key ?? '',
      order: 'asc',
    }
  )
})

const keyedItems = computed(() => {
  if (!props.data || props.data.length === 0) {
    return []
  }
  return props.data.map((item, ndx) => {
    return {
      ...item,
      _data_table_key: ndx,
    }
  })
})

const sortedItems = computed(() => {
  return [...keyedItems.value].sort((a, b) => {
    const aValue = resolvePath(a, sortBy.value.key)
    const bValue = resolvePath(b, sortBy.value.key)

    if (aValue == null && bValue == null) return 0
    if (aValue == null) return sortBy.value.order === 'asc' ? -1 : 1
    if (bValue == null) return sortBy.value.order === 'asc' ? 1 : -1

    if (aValue < bValue) {
      return sortBy.value.order === 'asc' ? -1 : 1
    }
    if (aValue > bValue) {
      return sortBy.value.order === 'asc' ? 1 : -1
    }

    return 0
  })
})

const sortTable = (key: string) => {
  if (sortBy.value.key === key) {
    sortByModel.value = {
      key,
      order: sortBy.value.order === 'asc' ? 'desc' : 'asc',
    }
  } else {
    sortByModel.value = {
      key,
      order: 'asc',
    }
  }
}

const formatCellSlotName = (key: string): string => key.replace('.', '_')
</script>

<template>
  <table class="relative w-full border-[.5px] border-border dark:border-gray-500">
    <colgroup v-if="headers">
      <col
        v-for="header in resolvedHeaders"
        :key="header.key"
        class="[header.colgroup ?? 'w-[20%]']"
      />
    </colgroup>
    <div
      v-if="loading"
      class="absolute inset-0 z-10 flex items-center justify-center bg-gray-200 bg-opacity-20"
    />
    <thead>
      <tr class="relative border-b border-b-gray-200 dark:border-b-gray-500">
        <th
          v-for="header in resolvedHeaders"
          :key="header.key"
          @click="header.sortByKey !== null && sortTable(header.sortByKey ?? header.key)"
          class="bg-gray-50 p-4 dark:(backdrop-blur-md bg-[rgb(10,70,53)] bg-opacity-[.35])"
          :class="{
            'cursor-pointer': header.sortByKey !== null,
            'hidden sm:table-cell': props.hideOnMobile?.includes(header.key),
          }"
        >
          <div class="flex items-center font-medium">
            <div class="uppercase relative whitespace-nowrap text-xs text-foreground">
              <template v-if="header.label">
                {{ header.label }}
              </template>
              <template v-else>
                <div class="skeleton w-20">&nbsp;</div>
              </template>
              <div
                v-if="header.sortByKey !== null"
                class="absolute right-0 top-[-1px] h-5 w-5 flex translate-x-full items-center justify-center"
                :class="{ invisible: sortBy.key !== header.sortByKey && sortBy.key !== header.key }"
              >
                <Icon
                  name="chevron"
                  class="w-2 transform text-foreground"
                  :class="{ 'rotate-180': sortBy.order === 'desc' }"
                />
              </div>
            </div>
          </div>
        </th>
        <div v-if="loading" class="absolute inset-x-0 bottom-0 overflow-hidden">
          <div class="animate-slide-left-right h-0.5 bg-gray-400" />
        </div>
      </tr>
    </thead>

    <tbody>
      <tr
        v-for="(item, index) in sortedItems"
        :key="item._data_table_key"
        class="hover:bg-gray-25 border-b-gray-200 dark:border-b-gray-500"
        :class="[
          props.alternateRowFill && index % 2 !== 0 ? 'bg-gray-50' : '',
          index !== sortedItems.length - 1 ? 'border-b' : '',
        ]"
        @click="rowClick && emit('rowClick', item)"
      >
        <slot :rowData="item">
          <td
            v-for="header in resolvedHeaders"
            :key="header.key"
            class="p-4 text-sm text-foreground"
            :class="{ 'hidden sm:table-cell': props.hideOnMobile?.includes(header.key) }"
          >
            <slot
              :name="formatCellSlotName(header.key)"
              :data="resolvePath(item, header.key)"
              :rowData="item"
              :index="index"
            >
              <template v-if="header.key !== 'actions'">
                <span>{{ resolvePath(item, header.key) }}</span>
              </template>
              <template v-else>
                <div class="flex align-middle space-x-2">
                  <button
                    v-if="canEdit"
                    @click="emit('edit', item)"
                    class="inline-flex items-center"
                  >
                    Edit
                    <Icon name="edit" size="sm" class="text-success-500 ml-2" />
                  </button>
                  <button
                    v-if="canDelete"
                    @click="emit('delete', item)"
                    class="inline-flex items-center"
                  >
                    Delete
                    <Icon name="trash" size="sm" class="text-error-500 ml-2" />
                  </button>
                </div>
              </template>
            </slot>
          </td>
        </slot>
      </tr>
    </tbody>
  </table>
</template>
