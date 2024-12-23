import { useQuery } from '@tanstack/vue-query'
import { useDateRange } from '@/features/date-range/useDateRange'
import { type Ref, watch } from 'vue'
import api from './api'

export type StringListItem = {
  avg_soc: null
  avg_temp: null
  stringid: 1
  strings: 'String 01'
  voltage_sum: null
}

type ApiResponse = StringListItem[]

const fetchStringList = async (params: {
  in_start_date: string
  in_end_date: string
  in_cube_id: number
}): Promise<ApiResponse> => {
  const response = await api.get<ApiResponse>('/rpc/get_string_list', { params })
  return response.data
}

export const useStringList = (cubeId: Ref<number>) => {
  const dateRange = useDateRange()

  const { data, isLoading, error, refetch } = useQuery<StringListItem[], unknown, StringListItem[]>(
    {
      queryKey: ['get_string_list', dateRange.dateRange, cubeId],
      queryFn: () =>
        fetchStringList({
          in_cube_id: cubeId.value,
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
    cubeId,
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
