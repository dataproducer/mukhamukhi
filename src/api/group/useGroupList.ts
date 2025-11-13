import { useQuery } from '@tanstack/vue-query'
import { computed, type Ref } from 'vue'
import api from '../api'
import { useDateInterval } from '@/features/date-interval/useDateInterval'
import dayjs from '@/lib/dayjs'

export type GroupList = {
  count_string: number
  parent_name: string
  parent_type: string
  group_id: number
  sum_discharge_energy: number
  sum_charge_energy: number
  charge_power: number
  discharge_power: number
  rest_power: number
  sum_power: number
  avg_temp: number
  avg_soc: number
  avg_soh: number
  status: 'online' | 'offline'
  is_leaf: boolean
}

type ApiResponse = GroupList[]

const fetchGroupList = async (params: {
  in_start_date: string
  in_end_date: string
  in_system_id: number
  in_group_id?: number
}): Promise<ApiResponse> => {
  const response = await api.get<ApiResponse>('/rpc/get_group_list', { params })
  return response.data
}

export const useGroupList = (
  systemId: Ref<number | undefined>,
  groupId?: Ref<number | undefined>,
) => {
  const dateInterval = useDateInterval()

  const { data, isLoading, error } = useQuery<GroupList[], unknown, GroupList[]>({
    queryKey: ['get_group_list', dateInterval.start, dateInterval.end, systemId, groupId],
    queryFn: () =>
      fetchGroupList({
        in_system_id: systemId.value || 0,
        in_group_id: groupId?.value || 0,
        in_start_date: dayjs(dateInterval.start.value).format('YYYY-MM-DDTHH:mm:ss'),
        in_end_date: dayjs(dateInterval.end.value).format('YYYY-MM-DDTHH:mm:ss'),
      }),

    staleTime: 1000 * 60 * 5, // 5 minutes
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    enabled: computed(() => !!systemId.value), // Only run if systemId is defined
  })

  return {
    data,
    isLoading,
    error,
  }
}
