import type { Ref } from 'vue'

export type MetricStats = {
  avg: number
  min: number
  max: number
}

// Generic trend metric type that uses MetricStats
export type TrendMetric<T extends string> = {
  [K in T as `${K}_${keyof MetricStats}`]: number
}

// Base trend response type
export type BaseTrendResponse = {
  bucket: string
}

// Generic trend response that combines base response with specific metric
export type GenericTrendResponse<T extends string> = BaseTrendResponse & TrendMetric<T>

// Specific trend response types using the generic structure
export type SocTrendResponse = GenericTrendResponse<'soc'>
export type TemperatureTrendResponse = GenericTrendResponse<'temp'>
export type PowerTrendResponse = GenericTrendResponse<'power'>
export type DurationTrendResponse = GenericTrendResponse<'duration'>
export type DischargeTrendResponse = GenericTrendResponse<'discharge'>

export type TrendResponse =
  | SocTrendResponse
  | TemperatureTrendResponse
  | PowerTrendResponse
  | DurationTrendResponse
  | DischargeTrendResponse

export type TrendItem = {
  date: string
  avg: number
  min: number
  max: number
}

export type SelectTrend<T extends TrendResponse> = (data: T[]) => TrendItem[]

export type AxisData = { x: number | string; y: number }

export type Trend = {
  name: string // the name of the trend: SoC, Temperature, Power, Duration, Discharge
  series: {
    name: string // the name of the parameter: avg, min, max
    data: AxisData[]
  }[]
}

export type TrendTypes =
  | 'soc'
  | 'temp'
  | 'power'
  | 'duration'
  | 'discharge'
  | 'components'
  | 'runtime'
export type Trends = { [K in TrendTypes]?: Ref<Trend> }
