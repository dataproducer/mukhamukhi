import { computed, type Ref } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { useDateRange } from '@/features/date-range/useDateRange'
import { fetchTrend, mapForChart } from '../utils/trends'

import type {
  SocTrendResponse,
  TemperatureTrendResponse,
  TrendResponse,
  VoltageTrendResponse,
  SelectTrend,
  TrendItem,
  Trends,
  CurrentTrendResponse,
} from '../types'

export const usePbuTrends = (pbuPosition: Ref<number>, stringId: Ref<number>) => {
  const dateRange = useDateRange()
  const timeBucket = computed(() => (dateRange.interval.value === 'Yesterday' ? 'hourly' : 'daily'))

  const createQuery = <T extends TrendResponse>(endpoint: string, select: SelectTrend<T>) => {
    return useQuery<T[], unknown, TrendItem[]>({
      queryKey: [endpoint, pbuPosition, stringId, timeBucket, dateRange.dateRange],
      queryFn: () =>
        fetchTrend<T>(endpoint, {
          in_pbu_position: pbuPosition.value,
          in_string_id: stringId.value,
          in_start_date: dateRange.dateRange.value.startDate,
          in_end_date: dateRange.dateRange.value.endDate,
          in_time_bucket: timeBucket.value,
        }),
      select,
      staleTime: 1000 * 60 * 5, // Cache for 5 minutes
    })
  }

  const socQuery = createQuery<SocTrendResponse>('get_pbu_soc_trend', (data) =>
    data.map((item) => ({
      date: item.bucket,
      avg: item.avg_soc,
      min: item.min_soc,
      max: item.max_soc,
    })),
  )
  const temperatureQuery = createQuery<TemperatureTrendResponse>(
    'get_pbu_temperature_trend',
    (data) =>
      data.map((item) => ({
        date: item.bucket,
        avg: item.avg_temp,
        min: item.min_temp,
        max: item.max_temp,
      })),
  )
  const voltageQuery = createQuery<VoltageTrendResponse>('get_pbu_voltage_trend', (data) =>
    data.map((item) => ({
      date: item.bucket,
      avg: item.avg_voltage,
      min: item.min_voltage,
      max: item.max_voltage,
    })),
  )
  const durationQuery = createQuery<CurrentTrendResponse>('get_pbu_current_trend', (data) =>
    data.map((item) => ({
      date: item.bucket,
      avg: item.avg_current,
      min: item.min_current,
      max: item.max_current,
    })),
  )
  const isLoading = computed(
    () =>
      socQuery.isLoading.value ||
      temperatureQuery.isLoading.value ||
      voltageQuery.isLoading.value ||
      durationQuery.isLoading.value,
  )

  const error = computed(
    () =>
      socQuery.error.value ||
      temperatureQuery.error.value ||
      voltageQuery.error.value ||
      durationQuery.error.value,
  )

  return {
    trends: {
      soc: computed(() => mapForChart('SoC', socQuery.data.value || [])),
      temp: computed(() => mapForChart('temp', temperatureQuery.data.value || [])),
      voltage: computed(() => mapForChart('voltage', voltageQuery.data.value || [])),
      current: computed(() => mapForChart('duration', durationQuery.data.value || [])),
    } as Trends,
    isLoading,
    error,
  }
}
