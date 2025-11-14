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
    in_customer_id: number | null
    in_time_bucket: string
    tz?: string
  },
  signal?: AbortSignal,
) => {
  const response = await api.get(endpoint, { params, signal })
  return response.data
}

export const useCustomerPlot = (
  customerId: Ref<number | undefined>,
  measure: Ref<TrendKey | undefined>,
) => {
  const dateInterval = useDateInterval()

  const timezone = computed(() => dayjs.tz.guess())

  const params = computed(() => ({
    in_customer_id: customerId.value ?? null,
    in_start_date: formatApiDate(dateInterval.start.value),
    in_end_date: formatApiDate(dateInterval.end.value),
    in_time_bucket: dateInterval.bucket.value,
    tz: timezone.value,
  }))

  const measureMap: Record<TrendKey, { endpoint: string; field: string; simpleEndpoint: string }> =
    {
      temp: {
        endpoint: 'get_customer_detailed_temperature_trend',
        field: 'avg_temp',
        simpleEndpoint: 'get_customer_temperature_trend',
      },
      soc: {
        endpoint: 'get_customer_detailed_soc_trend',
        field: 'avg_soc',
        simpleEndpoint: 'get_customer_soc_trend',
      },
      voltage: {
        endpoint: 'get_customer_detailed_power_voltage_current_trend',
        field: 'calc_voltage',
        simpleEndpoint: 'get_customer_power_voltage_current_trend',
      },
      power: {
        endpoint: 'get_customer_detailed_power_voltage_current_trend',
        field: 'sum_power',
        simpleEndpoint: 'get_customer_power_voltage_current_trend',
      },
      current: {
        endpoint: 'get_customer_detailed_power_voltage_current_trend',
        field: 'sum_current',
        simpleEndpoint: 'get_customer_power_voltage_current_trend',
      },
    }

  const currentMeasureItem = computed(() => (measure.value ? measureMap[measure.value] : null))

  const simple = useQuery({
    queryKey: [
      'customer',
      customerId,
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
        !!customerId.value,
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
      'customer',
      customerId,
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
        !!customerId.value &&
        !!currentMeasureItem.value,
    ),
    staleTime: 1000 * 60 * 5,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    select: (data: any) => {
      if (!currentMeasureItem.value) return []
      const systemMap = new Map<string, { x: string[]; y: number[]; name: string; id: string }>()

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      data.forEach((item: any) => {
        const systemName = item['system_name'] || item['parent_name']
        const x = item.bucket
        const y = item[currentMeasureItem.value!.field]

        if (!systemMap.has(systemName)) {
          systemMap.set(systemName, {
            x: [],
            y: [],
            name: systemName,
            id: systemName,
          })
        }

        const system = systemMap.get(systemName)!
        system.x.push(x)
        system.y.push(y)
      })
      const mapped = Array.from(systemMap.values()).map((system) => ({
        x: system.x.map((x) => dayjs(x).format('YYYY-MM-DDTHH:mm:ss.SSSZ')),
        y: system.y,
        name: system.name,
        id: system.id,
      }))
      return mapped
    },
  })

  const queryClient = useQueryClient()

  const cancel = () => {
    queryClient.cancelQueries({
      queryKey: [
        'customer',
        customerId.value,
        'simple',
        dateInterval.start.value,
        dateInterval.end.value,
        measure.value,
      ],
    })
    queryClient.cancelQueries({
      queryKey: [
        'customer',
        customerId.value,
        'detailed',
        dateInterval.start.value,
        dateInterval.end.value,
        measure.value,
      ],
    })
  }

  return {
    customerCurrent: simple.data,
    measure: detailed.data,
    isLoading: computed(() => simple.isLoading.value || detailed.isLoading.value),
    error: computed(() => simple.error.value || detailed.error.value),
    cancelQuery: cancel,
  }
}
