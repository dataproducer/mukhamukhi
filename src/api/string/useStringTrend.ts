import { computed, type Ref } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { useDateRange } from '@/features/date-range/useDateRange'
import { fetchTrend, mapForChart } from '../utils/trends'

import type {
  SocTrendResponse,
  TemperatureTrendResponse,
  VoltageTrendResponse,
  PowerTrendResponse,
  DurationTrendResponse,
  DischargeTrendResponse,
  TrendResponse,
  SelectTrend,
  TrendItem,
  Trends,
} from '../types'

export const useStringTrends = (stringId: Ref<number | undefined>) => {
  const dateRange = useDateRange()

  const createQuery = <T extends TrendResponse>(endpoint: string, select: SelectTrend<T>) => {
    return useQuery<T[], unknown, TrendItem[]>({
      queryKey: [endpoint, stringId, dateRange.timeBucket, dateRange.dateRange],
      queryFn: () =>
        fetchTrend<T>(endpoint, {
          in_string_id: stringId.value,
          in_start_date: dateRange.dateRange.value.startDate,
          in_end_date: dateRange.dateRange.value.endDate,
          in_time_bucket: dateRange.timeBucket.value,
        }),
      select,
      staleTime: 1000 * 60 * 5, // Cache for 5 minutes
      enabled: computed(() => !!stringId.value),
    })
  }

  const socQuery = createQuery<SocTrendResponse>('get_string_soc_trend', (data) =>
    data.map((item) => ({
      date: item.bucket,
      avg: item.avg_soc,
     // min: item.min_soc,
     // max: item.max_soc,
    })),
  )
  const temperatureQuery = createQuery<TemperatureTrendResponse>(
    'get_string_temperature_trend',
    (data) =>
      data.map((item) => ({
        date: item.bucket,
        avg: item.avg_temp,
     //   min: item.min_temp,
     //   max: item.max_temp,
      })),
  )
  const voltageQuery = createQuery<VoltageTrendResponse>('get_string_voltage_trend', (data) =>
    data.map((item) => ({
      date: item.bucket,
      sum: item.sum_voltage,
    })),
  )
  const powerQuery = createQuery<PowerTrendResponse>('get_string_power_trend', (data) =>
    data.map((item) => ({
      date: item.bucket,
      sum: item.sum_power,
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
      //
      // @ts-expect-error sum_discharge_energy exists in API response but isn’t on DischargeTrendResponse
      total: item.sum_discharge_energy,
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
      power: computed(() => mapForChart('power', powerQuery.data.value || [], ['sum'])),
      voltage: computed(() => mapForChart('voltage', voltageQuery.data.value || [], ['sum'])),
      duration: computed(() => mapForChart('duration', durationQuery.data.value || [])),
      discharge: computed(() => mapForChart('discharge', dischargeQuery.data.value || [])),
    } as Trends,

    isLoading,
    error,
  }
}
