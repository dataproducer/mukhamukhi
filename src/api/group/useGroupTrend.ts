import { computed, type Ref } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { fetchTrend, mapForChart } from '../utils/trends'

import type {
  SocTrendResponse,
  TemperatureTrendResponse,
  // PowerTrendResponse,
  DurationTrendResponse,
  DischargeTrendResponse,
  PowerVoltageCurrentTrendResponse,
  TrendResponse,
  SelectTrend,
  TrendItem,
  Trends,
} from '../types'
import { useDateInterval } from '@/features/date-interval/useDateInterval'
import dayjs from '@/lib/dayjs'

export const useGroupTrend = (
  systemId: Ref<number | undefined>,
  groupId: Ref<number | undefined>,
) => {
  const dateInterval = useDateInterval()
  const timezone = computed(() =>
    dateInterval.bucket.value === 'daily' ? dayjs.tz.guess() : undefined,
  )

  const createQuery = <T extends TrendResponse>(
    endpoint: string,
    select: SelectTrend<T>,
    includeTimezone = false,
  ) => {
    return useQuery<T[], unknown, TrendItem[]>({
      queryKey: [
        endpoint,
        systemId,
        groupId,
        dateInterval.bucket,
        dateInterval.start,
        dateInterval.end,
        ...(includeTimezone ? [timezone] : []),
      ],
      queryFn: () =>
        fetchTrend<T>(endpoint, {
          in_system_id: systemId.value,
          in_group_id: groupId.value,
          in_start_date: dateInterval.start.value.toISOString(),
          in_end_date: dateInterval.end.value.toISOString(),
          in_time_bucket: dateInterval.bucket.value,
          ...(includeTimezone && timezone.value ? { tz: timezone.value } : {}),
        }),
      select,
      enabled: computed(() => !!groupId.value), // Only run if both systemId and groupId are truthy
      staleTime: 1000 * 60 * 5, // Cache for 5 minutes
    })
  }

  const socQuery = createQuery<SocTrendResponse>('get_group_soc_trend', (data) =>
    data.map((item) => ({
      date: item.bucket,
      avg: item.avg_soc,
      // min: item.min_soc,
      // max: item.max_soc,
    })),
  )
  const temperatureQuery = createQuery<TemperatureTrendResponse>(
    'get_group_temperature_trend',
    (data) =>
      data.map((item) => ({
        date: item.bucket,
        avg: item.avg_temp,
        //  min: item.min_temp,
        //  max: item.max_temp,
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
  const durationQuery = createQuery<DurationTrendResponse>(
    'get_group_duration_trend',
    (data) =>
      data.map((item) => ({
        date: item.bucket,
        avg: item.avg_discharge_duration,
      })),
    false,
  )
  const dischargeQuery = createQuery<DischargeTrendResponse>(
    'get_group_discharge_trend',
    (data) =>
      data.map((item) => ({
        date: item.bucket,
        total: item.total_energy_discharged,
      })),
    true,
  )

  const powerQuery = createQuery<PowerVoltageCurrentTrendResponse>(
    'get_group_power_voltage_current_trend',
    (data) =>
      data.map((item) => ({
        date: item.bucket,
        avg: item.sum_power,
      })),
  )

  const voltageQuery = createQuery<PowerVoltageCurrentTrendResponse>(
    'get_group_power_voltage_current_trend',
    (data) =>
      data.map((item) => ({
        date: item.bucket,
        avg: item.calc_voltage,
      })),
  )

  const currentQuery = createQuery<PowerVoltageCurrentTrendResponse>(
    'get_group_power_voltage_current_trend',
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
