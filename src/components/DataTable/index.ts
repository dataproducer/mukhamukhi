import DataTable from './DataTable.vue'
import DataTableFilter from './DataTableFilter.vue'
import DataTablePagination from './DataTablePagination.vue'
import { searchByValue } from './utils'
import type { Header, DataItem, SortItem, FilterItem } from './types'

import { useDataTable } from './useDataTable'

export { DataTable, DataTableFilter, searchByValue, useDataTable, DataTablePagination }
export type { Header, DataItem, SortItem, FilterItem }
