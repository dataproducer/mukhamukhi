import { computed, type Ref } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { useDateRange } from '@/features/date-range/useDateRange'
import { fetchTrend, mapForChart } from './utils/trends'

import type {
  SocTrendResponse,
  TemperatureTrendResponse,
  // PowerTrendResponse,
  DurationTrendResponse,
  DischargeTrendResponse,
  TrendResponse,
  SelectTrend,
  TrendItem,
  Trends,
} from './types'

export const useInverterTrends = (inverterId: Ref<number>) => {
  const dateRange = useDateRange()
  const timeBucket = computed(() => (dateRange.interval.value === 'Last day' ? 'hourly' : 'daily'))

  const createQuery = <T extends TrendResponse>(endpoint: string, select: SelectTrend<T>) => {
    return useQuery<T[], unknown, TrendItem[]>({
      queryKey: [endpoint, inverterId, timeBucket, dateRange.dateRange],
      queryFn: () =>
        fetchTrend<T>(endpoint, {
          in_inverter_id: inverterId.value,
          in_start_date: dateRange.dateRange.value.startDate,
          in_end_date: dateRange.dateRange.value.endDate,
          in_time_bucket: timeBucket.value,
        }),
      select,
      staleTime: 1000 * 60 * 5, // Cache for 5 minutes
    })
  }

  const socQuery = createQuery<SocTrendResponse>('get_inverter_soc_trend', (data) =>
    data.map((item) => ({
      date: item.bucket,
      avg: item.soc_avg,
      min: item.soc_min,
      max: item.soc_max,
    })),
  )
  const temperatureQuery = createQuery<TemperatureTrendResponse>(
    'get_inverter_temperature_trend',
    (data) =>
      data.map((item) => ({
        date: item.bucket,
        avg: item.temp_avg,
        min: item.temp_min,
        max: item.temp_max,
      })),
  )
  // const componentsQuery = createQuery<PowerTrendResponse>(
  //   'get_inverter_components_trend',
  //   (
  //     data, // TODO: CHECK RETURN TYPE AND CHANGE NAME
  //   ) =>
  //     data.map((item) => ({
  //       date: item.bucket,
  //       avg: item.power_avg,
  //       min: item.power_min,
  //       max: item.power_max,
  //     })),
  // )
  const durationQuery = createQuery<DurationTrendResponse>('get_inverter_duration_trend', (data) =>
    data.map((item) => ({
      date: item.bucket,
      avg: item.duration_avg,
      min: item.duration_min,
      max: item.duration_max,
    })),
  )
  const dischargeQuery = createQuery<DischargeTrendResponse>(
    'get_inverter_discharge_trend',
    (data) =>
      data.map((item) => ({
        date: item.bucket,
        avg: item.discharge_avg,
        min: item.discharge_min,
        max: item.discharge_max,
      })),
  )

  const isLoading = computed(
    () =>
      socQuery.isLoading.value ||
      temperatureQuery.isLoading.value ||
      // componentsQuery.isLoading.value ||
      durationQuery.isLoading.value ||
      dischargeQuery.isLoading.value,
  )

  const error = computed(
    () =>
      socQuery.error.value ||
      temperatureQuery.error.value ||
      // componentsQuery.error.value ||
      durationQuery.error.value ||
      dischargeQuery.error.value,
  )

  return {
    trends: {
      soc: computed(() => mapForChart('SoC', socQuery.data.value || [])),
      temp: computed(() => mapForChart('temp', temperatureQuery.data.value || [])),
      // components: computed(() => mapForChart('power', componentsQuery.data.value || [])),
      duration: computed(() => mapForChart('duration', durationQuery.data.value || [])),
      discharge: computed(() => mapForChart('discharge', dischargeQuery.data.value || [])),
    } as Trends,
    isLoading,
    error,
  }
}
