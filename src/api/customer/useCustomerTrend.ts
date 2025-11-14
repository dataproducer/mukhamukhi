import { computed, type Ref } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { fetchTrend, mapForChart } from '../utils/trends'
import dayjs from '@/lib/dayjs'
import formatApiDate from '../utils/formatApiDate'

import type {
  SocTrendResponse,
  TemperatureTrendResponse,
  DurationTrendResponse,
  DischargeTrendResponse,
  // PowerVoltageCurrentTrendResponse,
  TrendResponse,
  SelectTrend,
  TrendItem,
  Trends,
} from '../types'
import { useDateInterval } from '@/features/date-interval/useDateInterval'
export const useCustomerTrends = (customerId: Ref<number | undefined>) => {
  const dateInterval = useDateInterval()

  const timezone = computed(() => dayjs.tz.guess())

  const createQuery = <T extends TrendResponse>(endpoint: string, select: SelectTrend<T>) => {
    return useQuery<T[], unknown, TrendItem[]>({
      queryKey: [endpoint, customerId, dateInterval.bucket, dateInterval.start, dateInterval.end],
      enabled: computed(() => !!customerId.value), // Only run if customerId is truthy
      queryFn: () =>
        fetchTrend<T>(endpoint, {
          in_customer_id: customerId.value || 0,
          in_start_date: formatApiDate(dateInterval.start.value),
          in_end_date: formatApiDate(dateInterval.end.value),
          in_time_bucket: dateInterval.bucket.value,
          tz: timezone.value,
        }),
      select,
      staleTime: 1000 * 60 * 5, // Cache for 5 minutes
    })
  }

  const socQuery = createQuery<SocTrendResponse>('get_customer_soc_trend', (data) =>
    data.map((item) => ({
      date: item.bucket,
      avg: item.avg_soc,
      // min: item.min_soc,
      // max: item.max_soc,
    })),
  )
  const temperatureQuery = createQuery<TemperatureTrendResponse>(
    'get_customer_temperature_trend',
    (data) =>
      data.map((item) => ({
        date: item.bucket,
        avg: item.avg_temp,
        // min: item.min_temp,
        // max: item.max_temp,
      })),
  )
  const durationQuery = createQuery<DurationTrendResponse>('get_customer_duration_trend', (data) =>
    data.map((item) => ({
      date: item.bucket,
      total: item.avg_discharge_duration,
    })),
  )
  const dischargeQuery = createQuery<DischargeTrendResponse>(
    'get_customer_discharge_trend',
    (data) =>
      data.map((item) => ({
        date: item.bucket,
        total: item.total_energy_discharged,
      })),
  )

  // const powerVoltageCurrentQuery = useQuery<
  //   PowerVoltageCurrentTrendResponse[],
  //   unknown,
  //   PowerVoltageCurrentTrendResponse[]
  // >({
  //   queryKey: [
  //     'get_customer_power_voltage_current_trend',
  //     customerId,
  //     dateInterval.bucket,
  //     dateInterval.start,
  //     dateInterval.end,
  //   ],
  //   enabled: computed(() => !!customerId.value),
  //   queryFn: () =>
  //     fetchTrend<PowerVoltageCurrentTrendResponse>('get_customer_power_voltage_current_trend', {
  //       in_customer_id: customerId.value || 0,
  //       in_start_date: dateInterval.startUTC.value.toISOString(),
  //       in_end_date: dateInterval.endUTC.value.toISOString(),
  //       in_time_bucket: dateInterval.bucket.value,
  //     }),
  //   staleTime: 1000 * 60 * 5,
  // })

  // const powerTrend = computed(
  //   () =>
  //     powerVoltageCurrentQuery.data.value?.map((item) => ({
  //       date: item.bucket,
  //       avg: item.avg_power,
  //       min: item.min_power,
  //       max: item.max_power,
  //     })) || [],
  // )

  // const voltageTrend = computed(
  //   () =>
  //     powerVoltageCurrentQuery.data.value?.map((item) => ({
  //       date: item.bucket,
  //       avg: item.avg_voltage,
  //       min: item.min_voltage,
  //       max: item.max_voltage,
  //     })) || [],
  // )

  // const currentTrend = computed(
  //   () =>
  //     powerVoltageCurrentQuery.data.value?.map((item) => ({
  //       date: item.bucket,
  //       avg: item.avg_current,
  //       min: item.min_current,
  //       max: item.max_current,
  //     })) || [],
  // )

  const isLoading = computed(
    () =>
      socQuery.isLoading.value ||
      temperatureQuery.isLoading.value ||
      // componentsQuery.isLoading.value ||
      durationQuery.isLoading.value ||
      dischargeQuery.isLoading.value,
    // powerVoltageCurrentQuery.isLoading.value,
  )

  const error = computed(
    () =>
      socQuery.error.value ||
      temperatureQuery.error.value ||
      // componentsQuery.error.value ||
      durationQuery.error.value ||
      dischargeQuery.error.value,
    // powerVoltageCurrentQuery.error.value,
  )

  return {
    trends: {
      soc: computed(() => mapForChart('SoC', socQuery.data.value || [])),
      temp: computed(() => mapForChart('temp', temperatureQuery.data.value || [])),
      // components: computed(() => mapForChart('power', componentsQuery.data.value || [])),
      discharge_duration: computed(() => mapForChart('duration', durationQuery.data.value || [])),
      energy_discharged: computed(() => mapForChart('discharge', dischargeQuery.data.value || [])),
      // power: computed(() => mapForChart('power', powerTrend.value)),
      // voltage: computed(() => mapForChart('voltage', voltageTrend.value)),
      // current: computed(() => mapForChart('current', currentTrend.value)),
    } as Trends,
    isLoading,
    error,
  }
}
