import { computed, type Ref } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { useDateRange } from '@/features/date-range/useDateRange'
import { fetchTrend, mapForChart } from '../utils/trends'

import type {
  SocTrendResponse,
  TemperatureTrendResponse,
  // PowerTrendResponse,
  DurationTrendResponse,
  DischargeTrendResponse,
  ChargeTrendResponse,
  TrendResponse,
  SelectTrend,
  TrendItem,
  Trends,
} from '../types'

export const useSystemTrends = (systemId: Ref<number>) => {
  const dateRange = useDateRange()
  const timeBucket = computed(() => (dateRange.interval.value === 'Yesterday' ? 'hourly' : 'daily'))

  const createQuery = <T extends TrendResponse>(endpoint: string, select: SelectTrend<T>) => {
    return useQuery<T[], unknown, TrendItem[]>({
      queryKey: [endpoint, systemId, timeBucket, dateRange.dateRange],
      queryFn: () =>
        fetchTrend<T>(endpoint, {
          in_system_id: systemId.value,
          in_start_date: dateRange.dateRange.value.startDate,
          in_end_date: dateRange.dateRange.value.endDate,
          in_time_bucket: timeBucket.value,
        }),
      select,
      staleTime: 1000 * 60 * 5, // Cache for 5 minutes
    })
  }

  const socQuery = createQuery<SocTrendResponse>('get_system_soc_trend', (data) =>
    data.map((item) => ({
      date: item.bucket,
      avg: item.avg_soc,
      min: item.min_soc,
      max: item.max_soc,
    })),
  )
  const temperatureQuery = createQuery<TemperatureTrendResponse>(
    'get_system_temperature_trend',
    (data) =>
      data.map((item) => ({
        date: item.bucket,
        avg: item.avg_temp,
        min: item.min_temp,
        max: item.max_temp,
      })),
  )
  const durationQuery = createQuery<DurationTrendResponse>('get_system_duration_trend', (data) =>
    data.map((item) => ({
      date: item.bucket,
      avg: item.avg_discharge_duration,
    })),
  )
  const dischargeQuery = createQuery<DischargeTrendResponse>('get_system_discharge_trend', (data) =>
    data.map((item) => ({
      date: item.bucket,
      total: item.total_energy_discharged,
    })),
  )

  const chargeQuery = createQuery<ChargeTrendResponse>('get_system_charge_trend', (data) =>
    data.map((item) => ({
      date: item.bucket,
      total: item.total_energy_charged,
    })),
  )

  const isLoading = computed(
    () =>
      socQuery.isLoading.value ||
      temperatureQuery.isLoading.value ||
      // componentsQuery.isLoading.value ||
      durationQuery.isLoading.value ||
      dischargeQuery.isLoading.value ||
      chargeQuery.isLoading.value,
  )

  const error = computed(
    () =>
      socQuery.error.value ||
      temperatureQuery.error.value ||
      // componentsQuery.error.value ||
      durationQuery.error.value ||
      dischargeQuery.error.value ||
      chargeQuery.error.value,
  )

  return {
    trends: {
      soc: computed(() => mapForChart('SoC', socQuery.data.value || [])),
      temp: computed(() => mapForChart('temp', temperatureQuery.data.value || [])),
      // components: computed(() => mapForChart('power', componentsQuery.data.value || [])),
      discharge_duration: computed(() => mapForChart('duration', durationQuery.data.value || [])),
      energy_discharged: computed(() => mapForChart('discharge', dischargeQuery.data.value || [])),
      energy_charged: computed(() => mapForChart('charge', chargeQuery.data.value || [])),
    } as Trends,
    isLoading,
    error,
  }
}
