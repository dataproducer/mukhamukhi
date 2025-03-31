import { computed, type Ref } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { useDateRange } from '@/features/date-range/useDateRange'
import { fetchTrend, mapForChart } from '../utils/trends'

import type {
  SocTrendResponse,
  TemperatureTrendResponse,
  VoltageTrendResponse,
  DurationTrendResponse,
  DischargeTrendResponse,
  TrendResponse,
  SelectTrend,
  TrendItem,
  Trends,
} from '../types'

export const useStringTrends = (stringId: Ref<number>) => {
  const dateRange = useDateRange()
  const timeBucket = computed(() => (dateRange.interval.value === 'Yesterday' ? 'hourly' : 'daily'))

  const createQuery = <T extends TrendResponse>(endpoint: string, select: SelectTrend<T>) => {
    return useQuery<T[], unknown, TrendItem[]>({
      queryKey: [endpoint, stringId, timeBucket, dateRange.dateRange],
      queryFn: () =>
        fetchTrend<T>(endpoint, {
          in_string_id: stringId.value,
          in_start_date: dateRange.dateRange.value.startDate,
          in_end_date: dateRange.dateRange.value.endDate,
          in_time_bucket: timeBucket.value,
        }),
      select,
      staleTime: 1000 * 60 * 5, // Cache for 5 minutes
    })
  }

  const socQuery = createQuery<SocTrendResponse>('get_string_soc_trend', (data) =>
    data.map((item) => ({
      date: item.bucket,
      avg: item.avg_soc,
      min: item.min_soc,
      max: item.max_soc,
    })),
  )
  const temperatureQuery = createQuery<TemperatureTrendResponse>(
    'get_string_temperature_trend',
    (data) =>
      data.map((item) => ({
        date: item.bucket,
        avg: item.avg_temp,
        min: item.min_temp,
        max: item.max_temp,
      })),
  )
  const powerQuery = createQuery<VoltageTrendResponse>(
    'get_string_power_voltage_current_trend',
    (data) =>
      data.map((item) => ({
        date: item.bucket,
        current: item.avg_current,
        power: item.sum_power,
        voltage: item.sum_voltage,
      })),
  )
  const durationQuery = createQuery<DurationTrendResponse>('get_string_duration_trend', (data) =>
    data.map((item) => ({
      date: item.bucket,
      avg: item.avg_discharge_duration,
    })),
  )
  const dischargeQuery = createQuery<DischargeTrendResponse>('get_string_discharge_trend', (data) =>
    data.map((item) => ({
      date: item.bucket,
      total: item.total_energy_discharged,
      // min: item.min_discharge,
      // max: item.max_discharge,
    })),
  )

  const isLoading = computed(
    () =>
      socQuery.isLoading.value ||
      temperatureQuery.isLoading.value ||
      powerQuery.isLoading.value ||
      durationQuery.isLoading.value ||
      dischargeQuery.isLoading.value,
  )

  const error = computed(
    () =>
      socQuery.error.value ||
      temperatureQuery.error.value ||
      powerQuery.error.value ||
      durationQuery.error.value ||
      dischargeQuery.error.value,
  )

  return {
    trends: {
      soc: computed(() => mapForChart('SoC', socQuery.data.value || [])),
      temp: computed(() => mapForChart('temp', temperatureQuery.data.value || [])),
      power: computed(() => mapForChart('power', powerQuery.data.value || [])),
      duration: computed(() => mapForChart('duration', durationQuery.data.value || [])),
      discharge: computed(() => mapForChart('discharge', dischargeQuery.data.value || [])),
    } as Trends,
    isLoading,
    error,
  }
}
