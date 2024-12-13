import { ref, computed } from 'vue'
import type { Ref } from 'vue'
import type { DataItem, FilterItem } from './types'
import { searchByValue } from './utils'

export const useDataTable = <T extends DataItem>(records: Ref<T[]>) => {
  const filterCriteria = ref<FilterItem | null>(null)

  const filteredRecords = computed(() => {
    if (!filterCriteria.value || !filterCriteria.value.value) {
      return records.value
    }
    return searchByValue(
      records.value,
      filterCriteria.value.value,
      filterCriteria.value.field ? [filterCriteria.value.field] : undefined,
    )
  })

  const setFilter = (search: FilterItem) => {
    filterCriteria.value = search
  }

  const resetFilter = () => {
    filterCriteria.value = null
  }

  return { setFilter, resetFilter, filteredRecords }
}
