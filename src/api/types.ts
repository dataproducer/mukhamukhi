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

export type TrendItem = {
  date: string
  avg?: number
  min?: number
  max?: number
  total?: number
  count?: number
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
