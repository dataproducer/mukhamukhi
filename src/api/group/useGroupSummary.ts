import { useQuery } from '@tanstack/vue-query'
import { computed, type Ref } from 'vue'
import api from '../api'
import { useDateInterval } from '@/features/date-interval/useDateInterval'
import dayjs from '@/lib/dayjs'

export type GroupSummary = {
  count_string: number
  count_child: number
  child_group_name: string
  avg_discharge_energy: number
  min_discharge_energy: number
  avg_charge_energy: number
  charge_power: number
  discharge_power: number
  rest_power: number
  sum_power: number
  avg_temp: number
  min_temp: number
  max_temp: number
  avg_soc: number
  min_soc: number
  max_soc: number
  avg_soh: number
  min_soh: number
  max_soh: number
  is_leaf: boolean
}
type ApiResponse = GroupSummary[]

const fetchGroupSummary = async (params: {
  in_group_id: number
  in_start_date: string
  in_end_date: string
}): Promise<ApiResponse> => {
  const response = await api.get<ApiResponse>('/rpc/get_group_summary', { params })
  return response.data
}

export const useGroupSummary = (group_id: Ref<number | undefined>) => {
  const dateInterval = useDateInterval()

  const { data, isLoading, error } = useQuery<GroupSummary[], unknown, GroupSummary>({
    queryKey: ['get_group_summary', dateInterval.start, dateInterval.end, group_id],
    enabled: computed(() => !!group_id.value), // Only run if group_id is defined
    queryFn: () =>
      fetchGroupSummary({
        in_start_date: dayjs(dateInterval.start.value).format('YYYY-MM-DDTHH:mm:ss'),
        in_end_date: dayjs(dateInterval.end.value).format('YYYY-MM-DDTHH:mm:ss'),
        in_group_id: group_id.value || 0,
      }),
    select: (data): GroupSummary => {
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
