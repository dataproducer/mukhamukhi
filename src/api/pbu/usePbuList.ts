import { useQuery } from '@tanstack/vue-query'
import { type Ref, computed } from 'vue'
import api from '../api'
import { useDateInterval } from '@/features/date-interval/useDateInterval'
import formatApiDate from '../utils/formatApiDate'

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

export const usePbuList = (stringId: Ref<number | undefined>) => {
  const dateInterval = useDateInterval()

  const { data, isLoading, error } = useQuery<PbuListItem[], unknown, PbuListItem[]>({
    queryKey: ['get_pbu_list', dateInterval.start, dateInterval.end, stringId],
    queryFn: () =>
      stringId.value
        ? fetchPbuList({
            in_string_id: stringId.value,
            in_start_date: formatApiDate(dateInterval.start.value),
            in_end_date: formatApiDate(dateInterval.end.value),
          })
        : [],

    staleTime: 1000 * 60 * 5, // 5 minutes
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    enabled: computed(() => !!stringId.value),
  })

  return {
    data,
    isLoading,
    error,
  }
}
