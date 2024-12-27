import { computed, type Ref } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { useDateRange } from '@/features/date-range/useDateRange'
import api from './api'

import type {
  SocTrendResponse,
  TemperatureTrendResponse,
  PowerTrendResponse,
  DurationTrendResponse,
  DischargeTrendResponse,
  TrendResponse,
  SelectTrend,
  TrendItem,
  AxisData,
  Trends,
} from './types'

type FetchParams = {
  in_block_id: number
  in_start_date: string
  in_end_date: string
  in_time_bucket: string
}

const fetchTrend = async <T>(endpoint: string, params: FetchParams): Promise<T[]> => {
  const response = await api.get<T[]>(`/rpc/${endpoint}`, { params })
  return response.data
}

export const useBlockTrends = (blockId: Ref<number>) => {
  const dateRange = useDateRange()
  const timeBucket = computed(() => (dateRange.interval.value === 'Last day' ? 'hourly' : 'daily'))

  const createQuery = <T extends TrendResponse>(endpoint: string, select: SelectTrend<T>) => {
    return useQuery<T[], unknown, TrendItem[]>({
      queryKey: [endpoint, blockId, timeBucket, dateRange.dateRange],
      queryFn: () =>
        fetchTrend<T>(endpoint, {
          in_block_id: blockId.value,
          in_start_date: dateRange.dateRange.value.startDate,
          in_end_date: dateRange.dateRange.value.endDate,
          in_time_bucket: timeBucket.value,
        }),
      select,
      staleTime: 1000 * 60 * 5, // Cache for 5 minutes
    })
  }

  const socQuery = createQuery<SocTrendResponse>('get_block_soc_trend', (data) =>
    data.map((item) => ({
      date: item.bucket,
      avg: item.soc_avg,
      min: item.soc_min,
      max: item.soc_max,
    })),
  )
  const temperatureQuery = createQuery<TemperatureTrendResponse>(
    'get_block_temperature_trend',
    (data) =>
      data.map((item) => ({
        date: item.bucket,
        avg: item.temp_avg,
        min: item.temp_min,
        max: item.temp_max,
      })),
  )
  const powerQuery = createQuery<PowerTrendResponse>(
    'get_block_power_voltage_current_trend',
    (data) =>
      data.map((item) => ({
        date: item.bucket,
        avg: item.power_avg,
        min: item.power_min,
        max: item.power_max,
      })),
  )
  const durationQuery = createQuery<DurationTrendResponse>('get_block_duration_trend', (data) =>
    data.map((item) => ({
      date: item.bucket,
      avg: item.duration_avg,
      min: item.duration_min,
      max: item.duration_max,
    })),
  )
  const dischargeQuery = createQuery<DischargeTrendResponse>('get_block_discharge_trend', (data) =>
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

  const mapForChart = (name: string, data: TrendItem[]) => {
    const parsed = {
      ...data.reduce(
        (acc, item) => {
          const date = item.date
          acc.avg.push({ x: date, y: item.avg })
          acc.min.push({ x: date, y: item.min })
          acc.max.push({ x: date, y: item.max })
          return acc
        },
        {
          avg: [] as AxisData[],
          min: [] as AxisData[],
          max: [] as AxisData[],
        },
      ),
    }
    return {
      name,
      series: [
        {
          name: 'max',
          data: parsed.max,
        },
        {
          name: 'avg',
          data: parsed.avg,
        },
        {
          name: 'min',
          data: parsed.min,
        },
      ],
    }
  }

  return {
    trends: {
      soc: computed(() => mapForChart('SoC', socQuery.data.value || [])),
      temp: computed(() => mapForChart('temp', temperatureQuery.data.value || [])),
      power: computed(() => mapForChart('power', powerQuery.data.value || [])),
      duration: computed(() => mapForChart('duration', durationQuery.data.value || [])),
      discharge: computed(() => mapForChart('discharge', dischargeQuery.data.value || [])),
    } as Trends,
    isLoading,
    error,
  }
}
