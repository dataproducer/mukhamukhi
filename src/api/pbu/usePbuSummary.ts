import { useQuery } from '@tanstack/vue-query'
import { type Ref } from 'vue'
import api from '../api'
import { useDateInterval } from '@/features/date-interval/useDateInterval'
import formatApiDate from '../utils/formatApiDate'

export type PbuSummary = {
  pbu_power: number
  count_active_pbu: number
  count_offline_pbu: number
  avg_soc: number
  min_soc: number
  max_soc: number
  avg_temp: number
  min_temp: number
  max_temp: number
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

export const usePbuSummary = (
  string_id: Ref<number | undefined>,
  in_pbu_position: Ref<number | undefined>,
) => {
  const dateInterval = useDateInterval()

  const { data, isLoading, error } = useQuery<PbuSummary[], unknown, PbuSummary>({
    queryKey: ['get_pbu_summary', dateInterval.start, dateInterval.end, in_pbu_position],
    enabled: !!string_id.value && in_pbu_position.value !== undefined,
    queryFn: () =>
      fetchPbuSummary({
        in_start_date: formatApiDate(dateInterval.start.value),
        in_end_date: formatApiDate(dateInterval.end.value),
        in_string_id: string_id?.value || 0,
        in_pbu_position: in_pbu_position?.value || 0,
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
