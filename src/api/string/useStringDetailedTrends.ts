import { computed, type Ref } from 'vue'
import { useRoute } from 'vue-router'
import { useQuery } from '@tanstack/vue-query'
import { useDateRange } from '@/features/date-range/useDateRange'
import { createTrendFetcher } from '@/api/trends/utils'
import type { TrendGroupData } from '@/api/trends/types'

export const trendFetchers = {
  temp: createTrendFetcher({
    endpointSimple: 'get_string_temperature_trend',
    endpointDetailed: 'get_string_detailed_temperature_trend',
    idField: 'pbu_pos', // this is for the each pbu on the detailed request
    nameField: 'pbu_name', // same as above
  }),
  soc: createTrendFetcher({
    endpointSimple: 'get_string_soc_trend',
    endpointDetailed: 'get_string_detailed_soc_trend',
    idField: 'pbu_pos',
    nameField: 'pbu_name',
  }),
  voltage: createTrendFetcher({
    endpointSimple: 'get_string_voltage_trend',
    endpointDetailed: 'get_string_detailed_voltage_trend',
    idField: 'pbu_pos',
    nameField: 'pbu_name',
  }),
  power: createTrendFetcher({
    endpointSimple: 'get_string_power_trend',
    endpointDetailed: 'get_string_detailed_power_trend',
    idField: 'pbu_pos',
    nameField: 'pbu_name',
  }),
  current: createTrendFetcher({
    endpointSimple: 'get_string_current_trend',
    endpointDetailed: 'get_string_detailed_current_trend',
    idField: 'pbu_pos',
    nameField: 'pbu_name',
  }),
}

type TrendKey = keyof typeof trendFetchers

export const useStringDetailedTrends = (stringId: Ref<number | undefined>) => {
  const route = useRoute()
  const dateRange = useDateRange()
  const currentTrend = computed<TrendKey>(() => {
    const trend = route.query.trend as string
    return (trend in trendFetchers ? trend : 'temp') as TrendKey
  })

  const fetcher = computed(() => trendFetchers[currentTrend.value])
  const params = computed(() => ({
    in_string_id: stringId.value || 0,
    in_start_date: dateRange.dateRange.value.startDate,
    in_end_date: dateRange.dateRange.value.endDate,
    in_time_bucket: dateRange.timeBucket.value,
  }))

  const simple = useQuery({
    queryKey: [
      'string',
      stringId,
      currentTrend,
      'simple',
      dateRange.dateRange,
      dateRange.timeBucket,
    ],
    queryFn: () => fetcher.value.simple(params.value),
    enabled: !!stringId.value,
    staleTime: 1000 * 60 * 5,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
  })

  const detailed = useQuery({
    queryKey: [
      'string',
      stringId,
      currentTrend,
      'detailed',
      dateRange.dateRange,
      dateRange.timeBucket,
    ],
    queryFn: () => fetcher.value.detailed(params.value),
    enabled: !!stringId.value,
    staleTime: 1000 * 60 * 5,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
  })

  const trends = computed<TrendGroupData[]>(() => {
    if (!simple.data.value || !detailed.data.value) return []
    return fetcher.value.map(simple.data.value, detailed.data.value)
  })

  return {
    trends,
    isLoading: computed(() => simple.isLoading.value || detailed.isLoading.value),
    error: computed(() => simple.error.value || detailed.error.value),
    currentTrend,
  }
}
