import { computed, type Ref } from 'vue'
import { useQuery } from '@tanstack/vue-query'

import api from '../api'
import { useDateInterval } from '@/features/date-interval/useDateInterval'
import formatApiDate from '../utils/formatApiDate'
import type { SystemCycleSummary } from '../types'

export type { SystemCycleSummary }

type ApiResponse = SystemCycleSummary[]

const fetchSystemCycleSummary = async (params: {
  in_system_id: number
  in_start_date: string
  in_end_date: string
}): Promise<ApiResponse> => {
  const response = await api.get<ApiResponse>('/rpc/get_system_cycle_summary', { params })
  return response.data
}

export const useSystemCycleSummary = (systemId: Ref<number | undefined>) => {
  const dateInterval = useDateInterval()

  const { data, isLoading, error } = useQuery<SystemCycleSummary[], unknown, SystemCycleSummary>({
    queryKey: ['get_system_cycle_summary', dateInterval.start, dateInterval.end, systemId],
    queryFn: () =>
      fetchSystemCycleSummary({
        in_system_id: systemId.value ?? 0,
        in_start_date: formatApiDate(dateInterval.start.value),
        in_end_date: formatApiDate(dateInterval.end.value),
      }),
    select: (data): SystemCycleSummary => data[0],
    enabled: computed(() => !!systemId.value),
    staleTime: 1000 * 60 * 5,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
  })

  return {
    data,
    isLoading,
    error,
  }
}
