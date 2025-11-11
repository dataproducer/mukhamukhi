import type { Ref } from 'vue'

// Base trend response type
export type BaseTrendResponse = {
  bucket: string
}

// Specific trend response types using the generic structure
export type SocTrendResponse = BaseTrendResponse & {
  avg_soc: number
  min_soc: number
  max_soc: number
}
export type TemperatureTrendResponse = BaseTrendResponse & {
  avg_temp: number
  min_temp: number
  max_temp: number
}
export type CurrentTrendResponse = BaseTrendResponse & {
  avg_current: number
  min_current: number
  max_current: number
}
export type VoltageTrendResponse = BaseTrendResponse & {
  avg_current: number
  sum_power: number
  sum_voltage: number
  avg_voltage: number
  min_voltage: number
  max_voltage: number
}
export type PowerTrendResponse = BaseTrendResponse & {
  sum_power: number
  min_power: number
  max_power: number
  avg_power: number
}

export type PowerVoltageCurrentTrendResponse = BaseTrendResponse & {
  avg_power: number
  min_power: number
  max_power: number
  avg_voltage: number
  min_voltage: number
  max_voltage: number
  avg_current: number
  min_current: number
  max_current: number
  sum_power: number
  sum_current: number
  calc_voltage: number
}

export type RuntimeTrendResponse = BaseTrendResponse & { total_discharge_run_time: number }
export type DurationTrendResponse = BaseTrendResponse & { avg_discharge_duration: number }
export type DischargeTrendResponse = BaseTrendResponse & { total_energy_discharged: number }
export type ChargeTrendResponse = BaseTrendResponse & { total_energy_charged: number }

export type TrendResponse =
  | SocTrendResponse
  | TemperatureTrendResponse
  | RuntimeTrendResponse
  | DurationTrendResponse
  | DischargeTrendResponse
  | ChargeTrendResponse
  | CurrentTrendResponse
  | VoltageTrendResponse
  | PowerTrendResponse
  | PowerVoltageCurrentTrendResponse

export type TrendItem = {
  date: string
  avg?: number | null
  min?: number | null
  max?: number | null
  total?: number | null
  count?: number | null
  sum?: number | null
}
export const trendItemKeys = ['avg', 'min', 'max', 'total', 'count', 'sum'] as const
export type TrendItemKey = (typeof trendItemKeys)[number]

export type SelectTrend<T extends TrendResponse> = (data: T[]) => TrendItem[]

export type AxisData = { x: number | string; y: number | null }

export type TimeBucket = 'hourly' | 'daily' | 'minute'

export type FetchMadatoryParams = {
  in_start_date: string
  in_end_date: string
  in_time_bucket?: TimeBucket
  tz?: string
}

export type FetchExclusiveParam =
  | { in_customer_id: number }
  | { in_system_id: number }
  | { in_group_id: number }
  | { in_string_id: number }
  | { in_pbu_position: number }
  | object

export type FetchParams = FetchMadatoryParams & FetchExclusiveParam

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
  | 'runtime'
  | 'discharge_duration'
  | 'energy_discharged'
  | 'energy_charged'
  | 'components'
  | 'discharge_run_time'
  | 'power'
  | 'voltage'
  | 'current'
export type Trends = { [K in TrendTypes]?: Ref<Trend> }
