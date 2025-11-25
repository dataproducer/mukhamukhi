import { computed, type Ref } from 'vue'
import { useQuery } from '@tanstack/vue-query'

import api from '../api'
import type { SystemCycleGroupList } from '../types'

export type { SystemCycleGroupList }

type ApiResponse = SystemCycleGroupList[]

const fetchSystemCycleGroupList = async (params: { in_cycle_id: number }): Promise<ApiResponse> => {
  const response = await api.get<ApiResponse>('/rpc/get_system_cycle_groups_list', { params })
  return response.data
}

export const useSystemCycleGroupList = (cycleId: Ref<number | undefined>) => {
  const { data, isLoading, error } = useQuery<SystemCycleGroupList[]>({
    queryKey: ['get_system_cycle_groups_list', cycleId],
    queryFn: () => fetchSystemCycleGroupList({ in_cycle_id: cycleId.value ?? 0 }),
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
