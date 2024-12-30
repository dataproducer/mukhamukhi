import { useQuery } from '@tanstack/vue-query'
import { useDateRange } from '@/features/date-range/useDateRange'
import type { Ref } from 'vue'
import api from './api'

export type InvertersList = {
  avg_duration: number
  avg_soc: number
  charge_energy: number
  discharge_energy: number
  inverter_id: number
  inverters: string
  no_of_strings: string
  status: 'offline' | 'online'
}

type ApiResponse = InvertersList[]

const fetchInvertersList = async (params: {
  in_start_date: string
  in_end_date: string
  in_system_id: number
}): Promise<ApiResponse> => {
  const response = await api.get<ApiResponse>('/rpc/get_inverter_list', { params })
  return response.data
}

export const useInvertersList = (systemId: Ref<number>) => {
  const dateRange = useDateRange()

  const { data, isLoading, error } = useQuery<InvertersList[], unknown, InvertersList[]>({
    queryKey: ['get_inverter_list', dateRange.dateRange, systemId],
    queryFn: () =>
      fetchInvertersList({
        in_system_id: systemId.value,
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
