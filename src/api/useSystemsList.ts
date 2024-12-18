import { useQuery } from '@tanstack/vue-query'
import { useDateRange } from '@/features/date-range/useDateRange'
import type { Ref } from 'vue'
import api from './api'

export type SystemsList = {
  avg_duration: number
  avg_soc: number
  charge_energy: number
  customer_name: string
  discharge_energy: number
  no_of_blocks: number
  no_of_inverters: number
  status: string
  system_name: string
  systemid: number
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

export const useSystemsList = (customerId: Ref<number>) => {
  const dateRange = useDateRange()

  const { data, isLoading, error } = useQuery<SystemsList[], unknown, SystemsList[]>({
    queryKey: ['get_system_list', dateRange.dateRange, customerId],
    queryFn: () =>
      fetchSystemsList({
        in_customer_id: customerId.value,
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
