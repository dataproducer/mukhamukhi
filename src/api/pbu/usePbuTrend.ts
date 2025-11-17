import { computed, type Ref } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { fetchTrend, mapForChart } from '../utils/trends'
import dayjs from '@/lib/dayjs'
import formatApiDate from '../utils/formatApiDate'

import type {
  SocTrendResponse,
  TemperatureTrendResponse,
  TrendResponse,
  VoltageTrendResponse,
  PowerTrendResponse,
  SelectTrend,
  TrendItem,
  Trends,
  CurrentTrendResponse,
} from '../types'
import { useDateInterval } from '@/features/date-interval/useDateInterval'

export const usePbuTrends = (
  pbuPosition: Ref<number | undefined>,
  stringId: Ref<number | undefined>,
) => {
  const dateInterval = useDateInterval()

  const timezone = computed(() => dayjs.tz.guess())

  const createQuery = <T extends TrendResponse>(endpoint: string, select: SelectTrend<T>) => {
    return useQuery<T[], unknown, TrendItem[]>({
      queryKey: [
        endpoint,
        pbuPosition,
        stringId,
        dateInterval.bucket,
        dateInterval.start,
        dateInterval.end,
      ],
      enabled: !!pbuPosition.value && !!stringId.value,
      queryFn: () =>
        fetchTrend<T>(endpoint, {
          in_pbu_position: pbuPosition.value,
          in_string_id: stringId.value,
          in_start_date: formatApiDate(dateInterval.start.value),
          in_end_date: formatApiDate(dateInterval.end.value),
          in_time_bucket: dateInterval.bucket.value,
          tz: timezone.value,
        }),
      select,
      staleTime: 1000 * 60 * 5, // Cache for 5 minutes
    })
  }

  const socQuery = createQuery<SocTrendResponse>('get_pbu_soc_trend', (data) => {
    return data.map((item) => ({
      date: item.bucket,
      avg: item.avg_soc,
      min: item.min_soc,
      max: item.max_soc,
    }))
  })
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
  const currentQuery = createQuery<CurrentTrendResponse>('get_pbu_current_trend', (data) =>
    data.map((item) => ({
      date: item.bucket,
      avg: item.avg_current,
      min: item.min_current,
      max: item.max_current,
    })),
  )
  const powerQuery = createQuery<PowerTrendResponse>('get_pbu_power_trend', (data) =>
    data.map((item) => ({
      date: item.bucket,
      avg: item.avg_power,
      min: item.min_power,
      max: item.max_power,
    })),
  )

  const isLoading = computed(
    () =>
      socQuery.isLoading.value ||
      temperatureQuery.isLoading.value ||
      voltageQuery.isLoading.value ||
      currentQuery.isLoading.value,
  )

  const error = computed(
    () =>
      socQuery.error.value ||
      temperatureQuery.error.value ||
      voltageQuery.error.value ||
      currentQuery.error.value,
  )

  return {
    trends: {
      soc: computed(() => mapForChart('SoC', socQuery.data.value || [], ['avg'])),
      temp: computed(() => mapForChart('temp', temperatureQuery.data.value || [], ['avg'])),
      voltage: computed(() => mapForChart('voltage', voltageQuery.data.value || [], ['avg'])),
      current: computed(() => mapForChart('duration', currentQuery.data.value || [], ['avg'])),
      power: computed(() => mapForChart('power', powerQuery.data.value || [], ['avg'])),
    } as Trends,
    isLoading,
    error,
  }
}
