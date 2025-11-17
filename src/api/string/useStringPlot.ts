import { computed, type Ref } from 'vue'
import { useQuery, useQueryClient } from '@tanstack/vue-query'

import api from '../api'
import dayjs from '@/lib/dayjs'
import type { BaseTrendResponse } from '@/api/trends/types'
import { useDateInterval } from '@/features/date-interval/useDateInterval'
import formatApiDate from '../utils/formatApiDate'

export type TrendKey = 'temp' | 'soc' | 'current' | 'voltage' | 'power'

// const fetchStringCurrent = async (params: {
//   in_start_date: string
//   in_end_date: string
//   in_string_id: number
//   in_time_bucket: string
// }) => {
//   const response = await api.get('/rpc/get_string_current_trend', { params })
//   return response.data
// }

const fetchDetailed = async (
  endpoint: string,
  params: {
    in_start_date: string
    in_end_date: string
    in_string_id: number
    in_time_bucket: string
    tz?: string
  },
  signal?: AbortSignal,
) => {
  const response = await api.get(endpoint, { params, signal })
  return response.data
}

export const useStringPlot = (
  stringId: Ref<number | undefined>,
  measure: Ref<TrendKey | undefined>,
) => {
  const dateInterval = useDateInterval()

  const timezone = computed(() => dayjs.tz.guess())

  const params = computed(() => ({
    in_string_id: stringId.value ?? 0,
    in_start_date: formatApiDate(dateInterval.start.value),
    in_end_date: formatApiDate(dateInterval.end.value),
    in_time_bucket: dateInterval.bucket.value,
    tz: timezone.value,
  }))

  const measureMap: Record<TrendKey, { endpoint: string; field: string; simpleEndpoint: string }> =
    {
      temp: {
        endpoint: 'get_string_detailed_temperature_trend',
        field: 'avg_temp',
        simpleEndpoint: 'get_string_temperature_trend',
      },
      soc: {
        endpoint: 'get_string_detailed_soc_trend',
        field: 'avg_soc',
        simpleEndpoint: 'get_string_soc_trend',
      },
      voltage: {
        endpoint: 'get_string_detailed_voltage_trend',
        field: 'sum_voltage',
        simpleEndpoint: 'get_string_voltage_trend',
      },
      power: {
        endpoint: 'get_string_detailed_power_trend',
        field: 'sum_power',
        simpleEndpoint: 'get_string_power_trend',
      },
      current: {
        endpoint: 'get_string_detailed_current_trend',
        field: 'avg_current',
        simpleEndpoint: 'get_string_current_trend',
      },
    }

  const currentMeasureItem = computed(() => (measure.value ? measureMap[measure.value] : null))

  const simple = useQuery({
    queryKey: [
      'string',
      stringId,
      'simple',
      dateInterval.start,
      dateInterval.end,
      dateInterval.bucket,
    ],
    queryFn: ({ signal }) =>
      fetchDetailed(`rpc/${measureMap['current'].simpleEndpoint}`, params.value, signal),
    enabled: computed(
      () => !!dateInterval.end.value && !!dateInterval.start.value && !!measure.value,
    ),
    staleTime: 1000 * 60 * 5,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    select: (data: (BaseTrendResponse & Record<string, number>)[]) => {
      const field = measureMap['current'].field
      const ret: { x: string[]; y: number[] } = { x: [], y: [] }
      for (const item of data) {
        ret.x.push(item.bucket)
        ret.y.push(item[field])
      }
      return ret
    },
  })

  const detailed = useQuery({
    queryKey: [
      'string',
      stringId,
      'detailed',
      dateInterval.start,
      dateInterval.end,
      dateInterval.bucket,
      measure,
    ],
    queryFn: ({ signal }) =>
      fetchDetailed(`rpc/${currentMeasureItem.value!.endpoint}`, params.value, signal),
    enabled: computed(
      () =>
        !!dateInterval.end.value &&
        !!dateInterval.start.value &&
        !!measure.value &&
        !!currentMeasureItem.value,
    ),
    staleTime: 1000 * 60 * 5,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    select: (data: any) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const reduced = data.reduce((acc: any, item: any) => {
        const pos = item['pbu_pos'] - 1
        const x = item.bucket
        const y = item[currentMeasureItem.value!.field]
        const name = item['pbu_name']
        if (!acc[pos]) acc[pos] = { x: [], y: [], name }
        acc[pos].x.push(x)
        acc[pos].y.push(y)
        return acc
      }, [])
      return reduced
    },
  })

  const queryClient = useQueryClient()

  const cancel = () => {
    // console.log('Cancelling queries for string plot')
    // queryClient.cancelQueries()
    queryClient.cancelQueries({
      queryKey: [
        'string',
        stringId.value,
        'simple',
        dateInterval.start.value,
        dateInterval.end.value,
        measure.value,
      ],
    })
    queryClient.cancelQueries({
      queryKey: [
        'string',
        stringId.value,
        'detailed',
        dateInterval.start.value,
        dateInterval.end.value,
        measure.value,
      ],
    })
  }

  return {
    stringCurrent: simple.data,
    measure: detailed.data,
    isLoading: computed(() => simple.isLoading.value || detailed.isLoading.value),
    error: computed(() => simple.error.value || detailed.error.value),
    cancelQuery: cancel,
  }
}
