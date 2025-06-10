import { computed, type Ref } from 'vue'
import { useRoute } from 'vue-router'
import { useQuery } from '@tanstack/vue-query'

import api from '../api'
import type { BaseTrendResponse } from '@/api/trends/types'

export type TrendKey = 'temp' | 'soc' | 'current' | 'voltage' | 'power'

const fetchStringCurrent = async (params: {
  in_start_date: string
  in_end_date: string
  in_string_id: number
  in_time_bucket: string
}) => {
  const response = await api.get('/rpc/get_string_current_trend', { params })
  return response.data
}

const fetchDetailed = async (
  endpoint: string,
  params: {
    in_start_date: string
    in_end_date: string
    in_string_id: number
    in_time_bucket: string
  },
) => {
  const response = await api.get(endpoint, { params })
  return response.data
}

export const useStringPlot = (
  stringId: Ref<number | undefined>,
  measure: Ref<TrendKey | undefined>,
) => {
  const route = useRoute()
  const start = computed(() => route.query.start as string)
  const end = computed(() => route.query.end as string)

  const params = computed(() => ({
    in_string_id: stringId.value ?? 0,
    in_start_date: new Date(start.value).toISOString(),
    in_end_date: new Date(end.value).toISOString(),
    in_time_bucket: 'daily',
  }))

  const simple = useQuery({
    queryKey: ['string', stringId, 'simple', start, end, measure],
    queryFn: () => fetchStringCurrent(params.value),
    enabled: computed(() => !!end.value && !!start.value && !!measure.value),
    staleTime: 1000 * 60 * 5,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    select: (data: (BaseTrendResponse & { avg_current: number })[]) => {
      const ret: { x: string[]; y: number[] } = { x: [], y: [] }
      for (const item of data) {
        ret.x.push(item.bucket)
        ret.y.push(item.avg_current)
      }
      return ret
    },
  })

  const measureMap: Record<TrendKey, { endpoint: string; field: string }> = {
    temp: { endpoint: 'get_string_detailed_temperature_trend', field: 'avg_temp' },
    soc: { endpoint: 'get_string_detailed_soc_trend', field: 'avg_soc' },
    voltage: { endpoint: 'get_string_detailed_voltage_trend', field: 'avg_voltage' },
    power: { endpoint: 'get_string_detailed_power_trend', field: 'avg_power' },
    current: { endpoint: 'get_string_detailed_current_trend', field: 'avg_current' },
  }

  const currentMeasureItem = computed(() => measureMap[measure.value!])

  const detailed = useQuery({
    queryKey: ['string', stringId, 'detailed', start, end, measure],
    queryFn: () => fetchDetailed(`rpc/${currentMeasureItem.value.endpoint}`, params.value),
    enabled: computed(() => !!end.value && !!start.value && !!measure.value),
    staleTime: 1000 * 60 * 5,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    select: (data: any) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const reduced = data.reduce((acc: any, item: any) => {
        const pos = item['pbu_pos']
        const x = item.bucket
        const y = item[currentMeasureItem.value.field]
        const name = item['pbu_name']
        if (!acc[pos]) acc[pos] = { x: [], y: [], name }
        acc[pos].x.push(x)
        acc[pos].y.push(y)
        return acc
      }, [])
      return reduced
    },
  })

  // const detailed = useQuery({
  //   queryKey: ['string', stringId, currentTrend, 'detailed', start, end],
  //   queryFn: () => {
  //     if (fetcher.value) {
  //       return fetcher.value.detailed(params.value)
  //     }
  //     return Promise.resolve([])
  //   },
  //   enabled: computed(() => !!end.value && !!start.value && !!fetcher.value),
  //   staleTime: 1000 * 60 * 5,
  //   refetchOnMount: false,
  //   refetchOnWindowFocus: false,
  // })

  // const measure = computed<TrendGroupData[]>(() => {
  //   if (!simple.data.value || !detailed.data.value) return []
  //   return fetcher?.value?.map(simple.data.value, detailed.data.value) || []
  // })

  return {
    stringCurrent: simple.data,
    measure: detailed.data,
    isLoading: computed(() => simple.isLoading.value || detailed.isLoading.value),
    error: computed(() => simple.error.value || detailed.error.value),
  }
}
