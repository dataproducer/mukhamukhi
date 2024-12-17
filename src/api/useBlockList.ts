import { useQuery } from '@tanstack/vue-query'
import { useDateRange } from '@/features/date-range/useDateRange'
import type { Ref } from 'vue'
import api from './api'

export type BlockList = {
  systemid: number
  system_name: string
  no_of_blocks: number
  no_of_inverters: number
  charge_energy: number
  discharge_energy: number
  avg_duration: number
  avg_soc: number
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

export const useBlockList = (systemId: Ref<number>) => {
  const dateRange = useDateRange()

  const { data, isLoading, error } = useQuery<BlockList[], unknown, BlockList[]>({
    queryKey: ['get_block_list', dateRange.dateRange, systemId],
    queryFn: () =>
      fetchBlockList({
        in_inverter_id: systemId.value,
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
