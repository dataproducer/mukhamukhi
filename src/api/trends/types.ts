export type TrendMetricFields = {
  avg?: number
  min?: number
  max?: number
  total?: number
  count?: number
  sum_power?: number
  avg_current?: number
}

export type BaseTrendResponse = { bucket: string }

export type TrendDataPoint = {
  date: string
} & TrendMetricFields

export type TrendGroupData = {
  groupId: number
  groupName: string
  values: TrendDataPoint[]
}
