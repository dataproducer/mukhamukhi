import { useQuery } from '@tanstack/vue-query'
import { useDateRange } from '@/features/date-range/useDateRange'
import type { Ref } from 'vue'
import api from './api'

export type BlockList = {
  avg_duration: number | null
  avg_soc: number
  blockid: number
  blocks: string
  charge_energy: number | null
  discharge_energy: number | null
  no_of_strings: number
  status: string
}

type ApiResponse = BlockList[]

const fetchBlockList = async (params: {
  in_start_date: string
  in_end_date: string
  in_inverter_id: number
}): Promise<ApiResponse> => {
  const response = await api.get<ApiResponse>('/rpc/get_block_list', { params })
  return response.data
}

export const useBlockList = (inverterId: Ref<number>) => {
  const dateRange = useDateRange()

  const { data, isLoading, error } = useQuery<BlockList[], unknown, BlockList[]>({
    queryKey: ['get_block_list', dateRange.dateRange, inverterId],
    queryFn: () =>
      fetchBlockList({
        in_inverter_id: inverterId.value,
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
