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

// Fleet Cycle types
export type FleetCycleSummary = {
  total_charged_energy: number | null
  total_discharged_energy: number | null
  avg_efficiency: number | null
  total_charged_plateau_energy: number | null
  total_discharged_plateau_energy: number | null
  avg_plateau_energy_efficiency: number | null
  avg_temperature: number | null
  avg_charging_duration_hours: number | null
  avg_discharging_duration_hours: number | null
}

export type FleetCycleList = {
  system_id: number
  system_name: string
  customer_id: number
  customer_name: string
  state: string
  cycle_count: number
  total_charged_energy: number
  total_discharged_energy: number
  total_discharged_energy_per_pbu: number
  min_efficiency: number
  max_efficiency: number
  avg_efficiency: number
  total_charged_plateau_energy: number
  total_discharged_plateau_energy: number
  total_discharged_plateau_energy_per_pbu: number
  min_plateau_energy_efficiency: number
  max_plateau_energy_efficiency: number
  avg_plateau_energy_efficiency: number
  avg_string_count: number
  min_temperature: number
  max_temperature: number
  avg_temperature: number
  min_charging_duration_hours: number
  max_charging_duration_hours: number
  avg_charging_duration_hours: number
  min_discharging_duration_hours: number
  max_discharging_duration_hours: number
  avg_discharging_duration_hours: number
}

// System Cycle types
export type SystemCycleSummary = {
  system_id: number
  system_name: string
  cycle_count: number
  total_charged_energy: number
  total_discharged_energy: number
  system_efficiency: number
  min_cycle_charged_energy: number
  min_cycle_discharged_energy: number
  max_cycle_charged_energy: number
  max_cycle_discharged_energy: number
  avg_cycle_charged_energy: number
  avg_cycle_discharged_energy: number
  min_cycle_efficiency: number
  max_cycle_efficiency: number
  avg_cycle_efficiency: number
  total_charged_plateau_energy: number
  total_discharged_plateau_energy: number
  min_cycle_charged_plateau_energy: number
  min_cycle_discharged_plateau_energy: number
  max_cycle_charged_plateau_energy: number
  max_cycle_discharged_plateau_energy: number
  avg_cycle_charged_plateau_energy: number
  avg_cycle_discharged_plateau_energy: number
  min_cycle_plateau_energy_efficiency: number
  max_cycle_plateau_energy_efficiency: number
  avg_cycle_plateau_energy_efficiency: number
  min_cycle_string_count: number
  max_cycle_string_count: number
  avg_cycle_string_count: number
  avg_cycle_start_soc: number
  avg_cycle_end_soc: number
}

export type SystemCycleList = {
  cycle_id: number
  system_cycle_count: number
  start_time: string
  end_time: string
  charged_energy: number
  discharged_energy: number
  discharged_energy_per_pbu: number
  efficiency: number
  charged_plateau_energy: number
  discharged_plateau_energy: number
  plateau_energy_efficiency: number
  min_string_charged_energy: number
  max_string_charged_energy: number
  avg_string_charged_energy: number
  min_string_discharged_energy: number
  max_string_discharged_energy: number
  avg_string_discharged_energy: number
  string_count: number
  completed: boolean
}

export type SystemCycleGroupSummary = {
  system_id: number
  system_name: string
  start_time: string
  end_time: string
  total_charged_energy: number
  total_discharged_energy: number
  efficiency: number
  total_charged_plateau_energy: number
  total_discharged_plateau_energy: number
  plateau_energy_efficiency: number
  min_charging_duration_hours: number
  max_charging_duration_hours: number
  avg_charging_duration_hours: number
  min_discharging_duration_hours: number
  max_discharging_duration_hours: number
  avg_discharging_duration_hours: number
  string_count: number
  avg_cycle_start_soc: number
  avg_cycle_end_soc: number
  nameplate_energy: number
  remaining_energy: number
  unused_energy: number
}

export type SystemCycleGroupList = {
  group_id: number
  group_name: string
  total_charged_energy: number
  total_discharged_energy: number
  avg_efficiency: number
  min_cycle_charged_energy: number
  min_cycle_discharged_energy: number
  max_cycle_charged_energy: number
  max_cycle_discharged_energy: number
  min_efficiency: number
  max_efficiency: number
  total_charged_plateau_energy: number | null
  total_discharged_plateau_energy: number | null
  avg_plateau_energy_efficiency: number | null
  min_cycle_charged_plateau_energy: number | null
  min_cycle_discharged_plateau_energy: number | null
  max_cycle_charged_plateau_energy: number | null
  max_cycle_discharged_plateau_energy: number | null
  min_plateau_energy_efficiency: number | null
  max_plateau_energy_efficiency: number | null
  string_count: number
  start_avg_soc: number
  end_avg_soc: number
}
