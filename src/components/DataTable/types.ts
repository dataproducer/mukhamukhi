/* eslint-disable @typescript-eslint/no-explicit-any */
export type Header = {
  key: string
  label: string
  sortByKey?: string | null
  colgroupClass?: string
}

export type DataItem = {
  [key: string]: any
}

export type SortItem = {
  key: string
  order: 'asc' | 'desc'
}

export type FilterItem = {
  value: string | number
  field?: string
}
