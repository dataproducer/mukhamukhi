import { computed, type Ref } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { fetchTrend, mapForChart } from '../utils/trends'
import dayjs from '@/lib/dayjs'
import formatApiDate from '../utils/formatApiDate'

import type {
  SocTrendResponse,
  TemperatureTrendResponse,
  // PowerTrendResponse,
  DurationTrendResponse,
  DischargeTrendResponse,
  PowerVoltageCurrentTrendResponse,
  ChargeTrendResponse,
  TrendResponse,
  SelectTrend,
  TrendItem,
  Trends,
  TimeBucket,
} from '../types'
import { useDateInterval } from '@/features/date-interval/useDateInterval'

export const useSystemTrends = (systemId: Ref<number | undefined>, bucketOverride?: TimeBucket) => {
  const dateInterval = useDateInterval()

  const timezone = computed(() => dayjs.tz.guess())

  const createQuery = <T extends TrendResponse>(endpoint: string, select: SelectTrend<T>) => {
    return useQuery<T[], unknown, TrendItem[]>({
      queryKey: [endpoint, systemId, dateInterval.bucket, dateInterval.start, dateInterval.end],
      queryFn: () =>
        fetchTrend<T>(endpoint, {
          in_system_id: systemId.value,
          in_start_date: formatApiDate(dateInterval.start.value),
          in_end_date: formatApiDate(dateInterval.end.value),
          in_time_bucket: bucketOverride || dateInterval.bucket.value,
          tz: timezone.value,
        }),
      select,
      staleTime: 1000 * 60 * 5, // Cache for 5 minutes
      enabled: computed(() => !!systemId.value),
    })
  }

  const socQuery = createQuery<SocTrendResponse>('get_system_soc_trend', (data) =>
    data.map((item) => ({
      date: item.bucket,
      avg: item.avg_soc,
      // min: item.min_soc,
      // max: item.max_soc,
    })),
  )
  const temperatureQuery = createQuery<TemperatureTrendResponse>(
    'get_system_temperature_trend',
    (data) =>
      data.map((item) => ({
        date: item.bucket,
        avg: item.avg_temp,
        // min: item.min_temp,
        // max: item.max_temp,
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

  const powerQuery = createQuery<PowerVoltageCurrentTrendResponse>(
    'get_system_power_voltage_current_trend',
    (data) =>
      data.map((item) => ({
        date: item.bucket,
        avg: item.sum_power,
      })),
  )

  const voltageQuery = createQuery<PowerVoltageCurrentTrendResponse>(
    'get_system_power_voltage_current_trend',
    (data) =>
      data.map((item) => ({
        date: item.bucket,
        avg: item.calc_voltage,
      })),
  )

  const currentQuery = createQuery<PowerVoltageCurrentTrendResponse>(
    'get_system_power_voltage_current_trend',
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
      chargeQuery.isLoading.value ||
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
      dischargeQuery.error.value ||
      chargeQuery.error.value ||
      powerQuery.error.value ||
      voltageQuery.error.value ||
      currentQuery.error.value,
  )

  return {
    trends: {
      soc: computed(() => mapForChart('SoC', socQuery.data.value || [])),
      temp: computed(() => mapForChart('temp', temperatureQuery.data.value || [])),
      // components: computed(() => mapForChart('power', componentsQuery.data.value || [])),
      discharge_duration: computed(() => mapForChart('duration', durationQuery.data.value || [])),
      energy_discharged: computed(() => mapForChart('discharge', dischargeQuery.data.value || [])),
      energy_charged: computed(() => mapForChart('charge', chargeQuery.data.value || [])),
      power: computed(() => mapForChart('power', powerQuery.data.value || [])),
      voltage: computed(() => mapForChart('voltage', voltageQuery.data.value || [])),
      current: computed(() => mapForChart('current', currentQuery.data.value || [])),
    } as Trends,
    isLoading,
    error,
  }
}
