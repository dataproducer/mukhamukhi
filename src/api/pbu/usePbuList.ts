import { useQuery } from '@tanstack/vue-query'
import { useDateRange } from '@/features/date-range/useDateRange'
import { type Ref, watch } from 'vue'
import api from '../api'

export type PbuListItem = {
  avg_soc: number
  avg_temp: number
  pbu_name: string
  pbu_pos: number
  stringid: number
  sum_voltage: number
}

type ApiResponse = PbuListItem[]

const fetchPbuList = async (params: {
  in_start_date: string
  in_end_date: string
  in_string_id: number
}): Promise<ApiResponse> => {
  const response = await api.get<ApiResponse>('/rpc/get_pbu_list', { params })
  return response.data
}

export const usePbuList = (stringId: Ref<number>) => {
  const dateRange = useDateRange()

  const { data, isLoading, error, refetch } = useQuery<PbuListItem[], unknown, PbuListItem[]>({
    queryKey: ['get_pbu_list', dateRange.dateRange, stringId],
    queryFn: () =>
      fetchPbuList({
        in_string_id: stringId.value,
        in_start_date: dateRange.dateRange.value.startDate,
        in_end_date: dateRange.dateRange.value.endDate,
      }),

    staleTime: 1000 * 60 * 5, // 5 minutes
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    enabled: false,
  })

  watch(
    stringId,
    (newStringId) => {
      if (newStringId) {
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
