import { useQuery } from '@tanstack/vue-query'
import { useDateRange } from '@/features/date-range/useDateRange'
import { type Ref, watch } from 'vue'
import api from '../api'

export type StringListItem = {
  avg_soc: null
  avg_temp: null
  string_id: number
  string_name: string
  sum_voltage: null
}

type ApiResponse = StringListItem[]

const fetchStringList = async (params: {
  in_start_date: string
  in_end_date: string
  in_group_id: number
}): Promise<ApiResponse> => {
  const response = await api.get<ApiResponse>('/rpc/get_string_list', { params })
  return response.data
}

export const useStringList = (groupId: Ref<number>) => {
  const dateRange = useDateRange()

  const { data, isLoading, error, refetch } = useQuery<StringListItem[], unknown, StringListItem[]>(
    {
      queryKey: ['get_string_list', dateRange.dateRange, groupId],
      queryFn: () =>
        fetchStringList({
          in_group_id: groupId.value,
          in_start_date: dateRange.dateRange.value.startDate,
          in_end_date: dateRange.dateRange.value.endDate,
        }),

      staleTime: 1000 * 60 * 5, // 5 minutes
      refetchOnMount: false,
      refetchOnWindowFocus: false,
      enabled: false,
    },
  )
  watch(
    groupId,
    (newCubeId) => {
      if (newCubeId) {
        refetch()
      }
    },
    { immediate: true },
  )

  return {
    data,
    isLoading,
    error,
  }
}
