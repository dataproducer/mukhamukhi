import { computed } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { fetchTrend, mapForChart } from '../utils/trends'
import dayjs from '@/lib/dayjs'
import formatApiDate from '../utils/formatApiDate'

import type {
  SocTrendResponse,
  TemperatureTrendResponse,
  DurationTrendResponse,
  DischargeTrendResponse,
  ChargeTrendResponse,
  TrendResponse,
  SelectTrend,
  TrendItem,
  Trends,
  TimeBucket,
} from '../types'
import { useDateInterval } from '@/features/date-interval/useDateInterval'

export const useFleetTrends = (bucketOverride?: TimeBucket) => {
  const dateInterval = useDateInterval()

  const timezone = computed(() => dayjs.tz.guess())

  const createQuery = <T extends TrendResponse>(endpoint: string, select: SelectTrend<T>) => {
    return useQuery<T[], unknown, TrendItem[]>({
      queryKey: [endpoint, dateInterval.bucket, dateInterval.start, dateInterval.end],
      queryFn: () =>
        fetchTrend<T>(endpoint, {
          in_start_date: formatApiDate(dateInterval.start.value),
          in_end_date: formatApiDate(dateInterval.end.value),
          in_time_bucket: bucketOverride || dateInterval.bucket.value,
          tz: timezone.value,
        }),
      select,
      staleTime: 1000 * 60 * 5, // Cache for 5 minutes
    })
  }

  const socQuery = createQuery<SocTrendResponse>('get_fleet_soc_trend', (data) =>
    data.map((item) => ({
      date: item.bucket,
      avg: item.avg_soc,
      // min: item.min_soc,
      // max: item.max_soc,
    })),
  )
  const temperatureQuery = createQuery<TemperatureTrendResponse>(
    'get_fleet_temperature_trend',
    (data) =>
      data.map((item) => ({
        date: item.bucket,
        avg: item.avg_temp,
        // min: item.min_temp,
        // max: item.max_temp,
      })),
  )
  // const runtimeQuery = createQuery<RuntimeTrendResponse>('get_fleet_runtime_trend', (data) => {
  //   return data.map((item) => ({
  //     date: item.bucket,
  //     total: item.total_discharge_run_time,
  //     // min: item.min_power,
  //     // max: item.max_power,
  //   }))
  // })
  const durationQuery = createQuery<DurationTrendResponse>('get_fleet_duration_trend', (data) =>
    data.map((item) => ({
      date: item.bucket,
      total: item.avg_discharge_duration,
    })),
  )
  const dischargeQuery = createQuery<DischargeTrendResponse>('get_fleet_discharge_trend', (data) =>
    data.map((item) => ({
      date: item.bucket,
      total: item.total_energy_discharged,
    })),
  )

  const chargeQuery = createQuery<ChargeTrendResponse>('get_fleet_charge_trend', (data) =>
    data.map((item) => ({
      date: item.bucket,
      total: item.total_energy_charged,
    })),
  )

  const isLoading = computed(
    () =>
      socQuery.isLoading.value ||
      temperatureQuery.isLoading.value ||
      //runtimeQuery.isLoading.value ||
      durationQuery.isLoading.value ||
      dischargeQuery.isLoading.value ||
      chargeQuery.isLoading.value,
  )

  const error = computed(
    () =>
      socQuery.error.value ||
      temperatureQuery.error.value ||
      //runtimeQuery.error.value ||
      durationQuery.error.value ||
      dischargeQuery.error.value ||
      chargeQuery.error.value,
  )

  return {
    trends: {
      soc: computed(() => mapForChart('soc', socQuery.data.value || [])),
      temp: computed(() => mapForChart('temp', temperatureQuery.data.value || [])),
      // discharge_run_time: computed(() => mapForChart('runtime', runtimeQuery.data.value || [])),
      discharge_duration: computed(() => mapForChart('duration', durationQuery.data.value || [])),
      energy_discharged: computed(() => mapForChart('discharge', dischargeQuery.data.value || [])),
      energy_charged: computed(() => mapForChart('charge', chargeQuery.data.value || [])),
    } as Trends,
    isLoading,
    error,
  }
}
