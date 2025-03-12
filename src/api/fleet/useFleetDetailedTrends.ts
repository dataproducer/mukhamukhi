/*
rpc/get_fleet_detailed_temperature_trend
rpc/get_fleet_detailed_soc_trend
rpc/get_fleet_detailed_duration_trend
rpc/get_fleet_detailed_charge_trend
rpc/get_fleet_detailed_discharge_trend
*/
import { computed } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { useDateRange } from '@/features/date-range/useDateRange'
import { fetchTrend, mapForChart } from '../utils/trends'

import type {
  SocTrendResponse,
  TemperatureTrendResponse,
  RuntimeTrendResponse,
  DurationTrendResponse,
  DischargeTrendResponse,
  TrendResponse,
  SelectTrend,
  TrendItem,
  Trends,
} from '../types'

export const useFleetDetailedTrends = () => {
  const dateRange = useDateRange()
  const timeBucket = computed(() => (dateRange.interval.value === 'Yesterday' ? 'hourly' : 'daily'))

  const createQuery = <T extends TrendResponse>(endpoint: string, select: SelectTrend<T>) => {
    return useQuery<T[], unknown, TrendItem[]>({
      queryKey: [endpoint, timeBucket, dateRange.dateRange],
      queryFn: () =>
        fetchTrend<T>(endpoint, {
          in_start_date: dateRange.dateRange.value.startDate,
          in_end_date: dateRange.dateRange.value.endDate,
          in_time_bucket: timeBucket.value,
        }),
      select,
      staleTime: 1000 * 60 * 5, // Cache for 5 minutes
    })
  }

  const socQuery = createQuery<SocTrendResponse>('get_fleet_detailed_soc_trend', (data) =>
    data.map((item) => ({
      date: item.bucket,
      avg: item.avg_soc,
      min: item.min_soc,
      max: item.max_soc,
    })),
  )
  const temperatureQuery = createQuery<TemperatureTrendResponse>(
    'get_fleet_detailed_temperature_trend',
    (data) =>
      data.map((item) => ({
        date: item.bucket,
        avg: item.avg_temp,
        min: item.min_temp,
        max: item.max_temp,
      })),
  )
  const runtimeQuery = createQuery<RuntimeTrendResponse>(
    'get_fleet_detailed_charge_trend',
    (data) => {
      return data.map((item) => ({
        date: item.bucket,
        total: item.total_discharge_run_time,
        // min: item.min_power,
        // max: item.max_power,
      }))
    },
  )
  const durationQuery = createQuery<DurationTrendResponse>(
    'get_fleet_detailed_duration_trend',
    (data) =>
      data.map((item) => ({
        date: item.bucket,
        total: item.avg_discharge_duration,
      })),
  )
  const dischargeQuery = createQuery<DischargeTrendResponse>(
    'get_fleet_detailed_discharge_trend',
    (data) =>
      data.map((item) => ({
        date: item.bucket,
        total: item.total_energy_discharged,
      })),
  )

  const isLoading = computed(
    () =>
      socQuery.isLoading.value ||
      temperatureQuery.isLoading.value ||
      runtimeQuery.isLoading.value ||
      durationQuery.isLoading.value ||
      dischargeQuery.isLoading.value,
  )

  const error = computed(
    () =>
      socQuery.error.value ||
      temperatureQuery.error.value ||
      runtimeQuery.error.value ||
      durationQuery.error.value ||
      dischargeQuery.error.value,
  )

  return {
    detailedTrends: {
      soc: computed(() => mapForChart('soc', socQuery.data.value || [])),
      temp: computed(() => mapForChart('temp', temperatureQuery.data.value || [])),
      discharge_run_time: computed(() => mapForChart('runtime', runtimeQuery.data.value || [])),
      discharge_duration: computed(() => mapForChart('duration', durationQuery.data.value || [])),
      energy_discharged: computed(() => mapForChart('discharge', dischargeQuery.data.value || [])),
    } as Trends,
    isLoading,
    error,
  }
}
