import { computed, type Ref } from 'vue'
import { useQuery } from '@tanstack/vue-query'

import api from '../api'
import type { SystemCycleGroupSummary } from '../types'

export type { SystemCycleGroupSummary }

type ApiResponse = SystemCycleGroupSummary[]

const fetchSystemCycleGroupSummary = async (params: { in_cycle_id: number }): Promise<ApiResponse> => {
  const response = await api.get<ApiResponse>('/rpc/get_system_cycle_groups_summary', { params })
  return response.data
}

export const useSystemCycleGroupSummary = (cycleId: Ref<number | undefined>) => {
  const { data, isLoading, error } = useQuery<
    SystemCycleGroupSummary[],
    unknown,
    SystemCycleGroupSummary | undefined
  >({
    queryKey: ['get_system_cycle_groups_summary', cycleId],
    queryFn: () => fetchSystemCycleGroupSummary({ in_cycle_id: cycleId.value ?? 0 }),
    select: (data) => data[0],
    enabled: computed(() => !!cycleId.value),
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
