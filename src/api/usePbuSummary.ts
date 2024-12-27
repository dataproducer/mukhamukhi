import { useQuery } from '@tanstack/vue-query'
import { useDateRange } from '@/features/date-range/useDateRange'
import { type Ref } from 'vue'
import api from './api'

export type PbuSummary = {
  average_soc: number
  maximum_soc: number
  minimum_soc: number
  pbu_active_count: number
  pbu_offline_count: number
  pbu_power: number
  temp_avg: number
  temp_max: number
  temp_min: number
}

type ApiResponse = PbuSummary[]

const fetchPbuSummary = async (params: {
  in_string_id: number
  in_pbu_position: number
  in_start_date: string
  in_end_date: string
}): Promise<ApiResponse> => {
  const response = await api.get<ApiResponse>('/rpc/get_pbu_summary', { params })
  return response.data
}

export const usePbuSummary = (string_id: Ref<number>, in_pbu_position: Ref<number>) => {
  const dateRange = useDateRange()

  const { data, isLoading, error } = useQuery<PbuSummary[], unknown, PbuSummary>({
    queryKey: ['get_pbu_summary', dateRange.dateRange, in_pbu_position],
    queryFn: () =>
      fetchPbuSummary({
        in_start_date: dateRange.dateRange.value.startDate,
        in_end_date: dateRange.dateRange.value.endDate,
        in_string_id: string_id.value,
        in_pbu_position: in_pbu_position.value,
      }),
    select: (data): PbuSummary => {
      return data[0]
    },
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
