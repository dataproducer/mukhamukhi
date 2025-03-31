export type TrendMetricFields = {
  avg?: number
  min?: number
  max?: number
  total?: number
  count?: number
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
