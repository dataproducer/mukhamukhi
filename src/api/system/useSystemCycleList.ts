import { computed, type Ref } from 'vue'
import { useQuery } from '@tanstack/vue-query'

import api from '../api'
import { useDateInterval } from '@/features/date-interval/useDateInterval'
import formatApiDate from '../utils/formatApiDate'
import type { SystemCycleList } from '../types'

export type { SystemCycleList }

type ApiResponse = SystemCycleList[]

const fetchSystemCycleList = async (params: {
  in_system_id: number
  in_start_date: string
  in_end_date: string
}): Promise<ApiResponse> => {
  const response = await api.get<ApiResponse>('/rpc/get_system_cycle_list', { params })
  return response.data
}

export const useSystemCycleList = (systemId: Ref<number | undefined>) => {
  const dateInterval = useDateInterval()

  const { data, isLoading, error } = useQuery<SystemCycleList[], unknown, SystemCycleList[]>({
    queryKey: ['get_system_cycle_list', dateInterval.start, dateInterval.end, systemId],
    queryFn: () =>
      fetchSystemCycleList({
        in_system_id: systemId.value ?? 0,
        in_start_date: formatApiDate(dateInterval.start.value),
        in_end_date: formatApiDate(dateInterval.end.value),
      }),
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
