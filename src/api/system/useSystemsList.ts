import { useQuery } from '@tanstack/vue-query'
import type { Ref } from 'vue'
import { computed } from 'vue'
import api from '../api'
import { useDateInterval } from '@/features/date-interval/useDateInterval'
import formatApiDate from '../utils/formatApiDate'

export type SystemsList = {
  avg_duration: number
  avg_soc: number
  charge_energy: number
  customer_name: string
  sum_discharge_energy: number
  sum_charge_energy: number
  count_string: number
  status: string
  system_name: string
  system_id: number
}

type ApiResponse = SystemsList[]

const fetchSystemsList = async (params: {
  in_start_date: string
  in_end_date: string
  in_customer_id: number
}): Promise<ApiResponse> => {
  const response = await api.get<ApiResponse>('/rpc/get_system_list', { params })
  return response.data
}

export const useSystemsList = (customerId: Ref<number | undefined>) => {
  const dateInterval = useDateInterval()

  const { data, isLoading, error } = useQuery<SystemsList[], unknown, SystemsList[]>({
    queryKey: ['get_system_list', dateInterval.start, dateInterval.end, customerId],
    queryFn: () =>
      fetchSystemsList({
        in_customer_id: customerId.value || 0,
        in_start_date: formatApiDate(dateInterval.start.value),
        in_end_date: formatApiDate(dateInterval.end.value),
      }),
    enabled: computed(() => !!customerId.value), // Only run if customerId is truthy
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
