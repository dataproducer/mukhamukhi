import { useQuery } from '@tanstack/vue-query'
import { type Ref } from 'vue'
import { computed } from 'vue'
import api from '../api'
import { useDateInterval } from '@/features/date-interval/useDateInterval'
import formatApiDate from '../utils/formatApiDate'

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

export const useStringList = (groupId: Ref<number | undefined>) => {
  const dateInterval = useDateInterval()

  const { data, isLoading, error } = useQuery<StringListItem[], unknown, StringListItem[]>({
    queryKey: ['get_string_list', dateInterval.start, dateInterval.end, groupId],
    enabled: computed(() => !!groupId.value),
    queryFn: () =>
      fetchStringList({
        in_group_id: groupId?.value || 0,
        in_start_date: formatApiDate(dateInterval.start.value),
        in_end_date: formatApiDate(dateInterval.end.value),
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
