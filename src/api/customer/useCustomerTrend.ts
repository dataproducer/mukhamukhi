import { computed, type Ref } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { useDateRange } from '@/features/date-range/useDateRange'
import { fetchTrend, mapForChart } from '../utils/trends'

import type {
  SocTrendResponse,
  TemperatureTrendResponse,
  DurationTrendResponse,
  DischargeTrendResponse,
  PowerVoltageCurrentResponse,
  TrendResponse,
  SelectTrend,
  TrendItem,
  Trends,
} from '../types'

export const useCustomerTrends = (customerId: Ref<number | undefined>) => {
  const dateRange = useDateRange()

  const createQuery = <T extends TrendResponse>(endpoint: string, select: SelectTrend<T>) => {
    return useQuery<T[], unknown, TrendItem[]>({
      queryKey: [endpoint, customerId, dateRange.timeBucket, dateRange.dateRange],
      enabled: computed(() => !!customerId.value), // Only run if customerId is truthy
      queryFn: () =>
        fetchTrend<T>(endpoint, {
          in_customer_id: customerId.value || 0,
          in_start_date: dateRange.dateRange.value.startDate,
          in_end_date: dateRange.dateRange.value.endDate,
          in_time_bucket: dateRange.timeBucket.value,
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
    //  max: item.max_soc,
    })),
  )
  const temperatureQuery = createQuery<TemperatureTrendResponse>(
    'get_customer_temperature_trend',
    (data) =>
      data.map((item) => ({
        date: item.bucket,
        avg: item.avg_temp,
      //  min: item.min_temp,
      //  max: item.max_temp,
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

  const powerQuery = createQuery<PowerVoltageCurrentResponse>(
    'get_customer_power_voltage_current_trend',
    (data) =>
      data.map((item) => ({
        date: item.bucket,
        avg: Math.round(item.sum_power/1000),
      })),
  )

  const voltageQuery = createQuery<PowerVoltageCurrentResponse>(
    'get_customer_power_voltage_current_trend',
    (data) =>
      data.map((item) => ({
        date: item.bucket,
        avg: item.calc_voltage,
      })),
  )

  const currentQuery = createQuery<PowerVoltageCurrentResponse>(
    'get_customer_power_voltage_current_trend',
    (data) =>
      data.map((item) => ({
        date: item.bucket,
        avg: item.sum_current,
      })),
  )

  const isLoading = computed(
    () =>
      socQuery.isLoading.value ||
      temperatureQuery.isLoading.value ||
      // componentsQuery.isLoading.value ||
      durationQuery.isLoading.value ||
      dischargeQuery.isLoading.value ||
      powerQuery.isLoading.value ||
      voltageQuery.isLoading.value ||
      currentQuery.isLoading.value,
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
      discharge_duration: computed(() => mapForChart('duration', durationQuery.data.value || [])),
      energy_discharged: computed(() => mapForChart('discharge', dischargeQuery.data.value || [])),
      power: computed(() => mapForChart('power', powerQuery.data.value || [])),
      voltage: computed(() => mapForChart('voltage', voltageQuery.data.value || [])),
      current: computed(() => mapForChart('current', currentQuery.data.value || [])),
    } as Trends,
    isLoading,
    error,
  }
}
