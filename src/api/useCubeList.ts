import { useQuery } from '@tanstack/vue-query'
import { useDateRange } from '@/features/date-range/useDateRange'
import type { Ref } from 'vue'
import api from './api'

export type CubeListItem = {
  cube_name: string
  cubeid: number
  soc: number
  temperature: number
  voltage: number
}

type ApiResponse = CubeListItem[]

const fetchCubeList = async (params: {
  in_start_date: string
  in_end_date: string
  in_block_id: number
}): Promise<ApiResponse> => {
  const response = await api.get<ApiResponse>('/rpc/get_cube_list', { params })
  return response.data
}

export const useCubeList = (blockId: Ref<number>) => {
  const dateRange = useDateRange()

  const { data, isLoading, error } = useQuery<CubeListItem[], unknown, CubeListItem[]>({
    queryKey: ['get_cube_list', dateRange.dateRange, blockId],
    queryFn: () =>
      fetchCubeList({
        in_block_id: blockId.value,
        in_start_date: dateRange.dateRange.value.startDate,
        in_end_date: dateRange.dateRange.value.endDate,
      }),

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
