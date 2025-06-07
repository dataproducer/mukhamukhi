import { useQuery } from '@tanstack/vue-query'

import { computed, type Ref } from 'vue'
import api from '../api'

export type GroupMeta = {
  system_id: number
  group_id: number
  l1_group_name: string
  is_l1_leaf: boolean
}

type ApiResponse = GroupMeta[]

const fetchGroupMeta = async (params: {
  in_system_id: number
  in_group_id?: number
}): Promise<ApiResponse> => {
  const response = await api.get<ApiResponse>('/rpc/get_group_meta_hierarchy', { params })
  return response.data
}

export const useGroupMeta = (
  systemId: Ref<number | undefined>,
  groupId: Ref<number | undefined>,
) => {
  const { data, isLoading, error } = useQuery<GroupMeta[], unknown, GroupMeta>({
    queryKey: ['get_group_meta_hierarchy', systemId, groupId],
    queryFn: () =>
      fetchGroupMeta({
        in_system_id: systemId.value || 0,
        in_group_id: groupId.value || 0,
      }),
    select: (data): GroupMeta => {
      return data[0]
    },
    enabled: computed(() => !!systemId.value), // Only run if customer_id is truthy
    staleTime: 1000 * 60 * 5, // 5 minutes
    refetchOnMount: false,
    refetchOnWindowFocus: false,
  })

  return {
    data,
    isLoading,
    error,
  }
}
