import { ref, computed } from 'vue'
import type { Ref } from 'vue'
import type { DataItem, FilterItem } from './types'
import { searchByValue } from './utils'

export const useDataTable = <T extends DataItem>(records: Ref<T[]>) => {
  const filterCriteria = ref<FilterItem | null>(null)

  const filteredRecords = computed(() => {
    const criteria = filterCriteria.value
    if (!criteria || !criteria.value) {
      return records.value
    }

    const { value, field } = criteria
    return searchByValue(records.value, value, field ? [field] : undefined)
  })

  const setFilter = (criteria: FilterItem) => {
    filterCriteria.value = criteria
  }

  const resetFilter = () => {
    filterCriteria.value = null
  }

  return { setFilter, resetFilter, filteredRecords }
}
