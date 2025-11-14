import { computed, type Ref } from 'vue'
import { useQuery, useQueryClient } from '@tanstack/vue-query'

import api from '../api'
import dayjs from '@/lib/dayjs'
import type { BaseTrendResponse } from '@/api/trends/types'
import { useDateInterval } from '@/features/date-interval/useDateInterval'
import formatApiDate from '../utils/formatApiDate'

export type TrendKey = 'temp' | 'soc' | 'current' | 'voltage' | 'power'

const fetchDetailed = async (
  endpoint: string,
  params: {
    in_start_date: string
    in_end_date: string
    in_system_id: number | null
    in_time_bucket: string
    tz?: string
  },
  signal?: AbortSignal,
) => {
  const response = await api.get(endpoint, { params, signal })
  return response.data
}

export const useSystemPlot = (
  systemId: Ref<number | undefined>,
  measure: Ref<TrendKey | undefined>,
) => {
  const dateInterval = useDateInterval()

  const timezone = computed(() => dayjs.tz.guess())

  const params = computed(() => ({
    in_system_id: systemId.value ?? null,
    in_start_date: formatApiDate(dateInterval.start.value),
    in_end_date: formatApiDate(dateInterval.end.value),
    in_time_bucket: dateInterval.bucket.value,
    tz: timezone.value,
  }))

  const measureMap: Record<TrendKey, { endpoint: string; field: string; simpleEndpoint: string }> =
    {
      temp: {
        endpoint: 'get_system_detailed_temperature_trend',
        field: 'avg_temp',
        simpleEndpoint: 'get_system_temperature_trend',
      },
      soc: {
        endpoint: 'get_system_detailed_soc_trend',
        field: 'avg_soc',
        simpleEndpoint: 'get_system_soc_trend',
      },
      voltage: {
        endpoint: 'get_system_detailed_power_voltage_current_trend',
        field: 'calc_voltage',
        simpleEndpoint: 'get_system_power_voltage_current_trend',
      },
      power: {
        endpoint: 'get_system_detailed_power_voltage_current_trend',
        field: 'sum_power',
        simpleEndpoint: 'get_system_power_voltage_current_trend',
      },
      current: {
        endpoint: 'get_system_detailed_power_voltage_current_trend',
        field: 'sum_current',
        simpleEndpoint: 'get_system_power_voltage_current_trend',
      },
    }

  const currentMeasureItem = computed(() => (measure.value ? measureMap[measure.value] : null))

  const simple = useQuery({
    queryKey: [
      'system',
      systemId,
      'simple',
      dateInterval.start,
      dateInterval.end,
      dateInterval.bucket,
      measure,
    ],
    queryFn: ({ signal }) => {
      const endpoint = measure.value ? measureMap[measure.value].simpleEndpoint : ''
      return fetchDetailed(`rpc/${endpoint}`, params.value, signal)
    },
    enabled: computed(
      () =>
        !!dateInterval.end.value &&
        !!dateInterval.start.value &&
        !!measure.value &&
        !!systemId.value,
    ),
    staleTime: 1000 * 60 * 5,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    select: (data: (BaseTrendResponse & Record<string, number>)[]) => {
      if (!measure.value) return { x: [], y: [] }
      const field = measureMap[measure.value].field
      const ret: { x: string[]; y: number[] } = { x: [], y: [] }
      for (const item of data) {
        ret.x.push(dayjs(item.bucket).format('YYYY-MM-DDTHH:mm:ss.SSSZ'))
        ret.y.push(item[field])
      }
      return ret
    },
  })

  const detailed = useQuery({
    queryKey: [
      'system',
      systemId,
      'detailed',
      dateInterval.start,
      dateInterval.end,
      dateInterval.bucket,
      measure,
    ],
    queryFn: ({ signal }) => {
      if (!currentMeasureItem.value) {
        throw new Error('Measure item not available')
      }
      return fetchDetailed(`rpc/${currentMeasureItem.value.endpoint}`, params.value, signal)
    },
    enabled: computed(
      () =>
        !!dateInterval.end.value &&
        !!dateInterval.start.value &&
        !!measure.value &&
        !!systemId.value &&
        !!currentMeasureItem.value,
    ),
    staleTime: 1000 * 60 * 5,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    select: (data: any) => {
      if (!currentMeasureItem.value) return []
      const groupMap = new Map<string, { x: string[]; y: number[]; name: string; id: string }>()

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      data.forEach((item: any) => {
        const groupName = item['group_name'] || item['parent_name']
        const x = item.bucket
        const y = item[currentMeasureItem.value!.field]

        if (!groupMap.has(groupName)) {
          groupMap.set(groupName, {
            x: [],
            y: [],
            name: groupName,
            id: groupName,
          })
        }

        const group = groupMap.get(groupName)!
        group.x.push(x)
        group.y.push(y)
      })
      const mapped = Array.from(groupMap.values()).map((group) => ({
        x: group.x.map((x) => dayjs(x).format('YYYY-MM-DDTHH:mm:ss.SSSZ')),
        y: group.y,
        name: group.name,
        id: group.id,
      }))
      return mapped
    },
  })

  const queryClient = useQueryClient()

  const cancel = () => {
    queryClient.cancelQueries({
      queryKey: [
        'system',
        systemId.value,
        'simple',
        dateInterval.start.value,
        dateInterval.end.value,
        measure.value,
      ],
    })
    queryClient.cancelQueries({
      queryKey: [
        'system',
        systemId.value,
        'detailed',
        dateInterval.start.value,
        dateInterval.end.value,
        measure.value,
      ],
    })
  }

  return {
    systemCurrent: simple.data,
    measure: detailed.data,
    isLoading: computed(() => simple.isLoading.value || detailed.isLoading.value),
    error: computed(() => simple.error.value || detailed.error.value),
    cancelQuery: cancel,
  }
}
